import os
import json
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
import shap

from sklearn.model_selection import TimeSeriesSplit, RandomizedSearchCV
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder, FunctionTransformer
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.ensemble import RandomForestRegressor
from xgboost import XGBRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

# Paths
BASE_DIR = "c:/SriLanka-Paddy-Climate-Intelligence/"
DATA_PATH = os.path.join(BASE_DIR, "data/processed/paddy_climate_master.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
REPORTS_DIR = os.path.join(BASE_DIR, "reports/phase4")
TABLES_DIR = os.path.join(REPORTS_DIR, "tables")
FIGURES_DIR = os.path.join(REPORTS_DIR, "figures")

os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(TABLES_DIR, exist_ok=True)
os.makedirs(FIGURES_DIR, exist_ok=True)

# Random Seed for reproducibility
SEED = 42
np.random.seed(SEED)

def prepare_data():
    df = pd.read_csv(DATA_PATH)
    # Map season to numeric
    df['season_num'] = df['season'].map({'Maha': 0, 'Yala': 1})
    
    # Feature Engineering: Rainfall Non-linear term
    df['rainfall_mm_sq'] = df['rainfall_mm'] ** 2

    # Filter Missing Targets
    df_train_ready = df.dropna(subset=['yield_kg_per_ha']).copy()
    
    # Sort chronologically for TimeSeriesSplit
    df_train_ready = df_train_ready.sort_values(by=['year', 'season_num', 'district']).reset_index(drop=True)
    
    # Define features
    target = 'yield_kg_per_ha'
    features = ['district', 'year', 'season_num', 'rainfall_mm', 'rainfall_mm_sq', 
                'oni_mean', 'oni_std', 'dmi_mean', 'dmi_std', 'oni_min', 'oni_max', 'dmi_min', 'dmi_max']
    
    # Split Train (1981-2015) and Test (2016-2024)
    train_mask = df_train_ready['year'] <= 2015
    test_mask = df_train_ready['year'] >= 2016
    
    X_train = df_train_ready.loc[train_mask, features]
    y_train = df_train_ready.loc[train_mask, target]
    
    X_test = df_train_ready.loc[test_mask, features]
    y_test = df_train_ready.loc[test_mask, target]
    
    test_meta = df_train_ready.loc[test_mask, ['district', 'year', 'season', 'yield_kg_per_ha']].copy()
    
    return X_train, y_train, X_test, y_test, test_meta

def get_preprocessor():
    num_features = ['year', 'season_num', 'rainfall_mm', 'rainfall_mm_sq', 'oni_mean', 'oni_std', 'dmi_mean', 'dmi_std', 'oni_min', 'oni_max', 'dmi_min', 'dmi_max']
    cat_features = ['district']
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), num_features),
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), cat_features)
        ])
    return preprocessor

def evaluate_model(y_true, y_pred):
    mae = mean_absolute_error(y_true, y_pred)
    rmse = root_mean_squared_error(y_true, y_pred)
    r2 = r2_score(y_true, y_pred)
    return mae, rmse, r2

def main():
    print("Loading and preparing data...")
    X_train, y_train, X_test, y_test, test_meta = prepare_data()
    
    print(f"Training set: {X_train.shape[0]} rows (1981-2015)")
    print(f"Test set: {X_test.shape[0]} rows (2016-2024)")
    
    preprocessor = get_preprocessor()
    tscv = TimeSeriesSplit(n_splits=5)
    
    # Models to evaluate
    models = {
        'Baseline (Mean)': DummyRegressor(strategy='mean'),
        'Linear Regression (Ridge)': Ridge(random_state=SEED),
        'Random Forest': RandomForestRegressor(random_state=SEED),
        'XGBoost': XGBRegressor(random_state=SEED, n_jobs=-1, objective='reg:squarederror')
    }
    
    # Hyperparameter grids
    param_grids = {
        'Baseline (Mean)': {},
        'Linear Regression (Ridge)': {
            'regressor__alpha': [0.1, 1.0, 10.0, 100.0]
        },
        'Random Forest': {
            'regressor__n_estimators': [100, 200, 300],
            'regressor__max_depth': [None, 10, 20, 30],
            'regressor__min_samples_split': [2, 5, 10]
        },
        'XGBoost': {
            'regressor__n_estimators': [100, 200, 300],
            'regressor__max_depth': [3, 5, 7],
            'regressor__learning_rate': [0.01, 0.05, 0.1],
            'regressor__subsample': [0.8, 1.0]
        }
    }
    
    results = []
    best_models = {}
    
    for name, model in models.items():
        print(f"\nTraining and tuning {name}...")
        pipeline = Pipeline([
            ('preprocessor', preprocessor),
            ('regressor', model)
        ])
        
        if param_grids[name]:
            search = RandomizedSearchCV(
                pipeline, param_distributions=param_grids[name], 
                n_iter=10, cv=tscv, scoring='neg_root_mean_squared_error',
                random_state=SEED, n_jobs=-1
            )
            search.fit(X_train, y_train)
            best_model = search.best_estimator_
            best_params = search.best_params_
        else:
            pipeline.fit(X_train, y_train)
            best_model = pipeline
            best_params = {}
            
        best_models[name] = best_model
        
        # Evaluate on Validation (Cross-Val Mean) and Test
        if param_grids[name]:
            val_rmse = -search.best_score_
        else:
            val_rmse = np.nan
            
        y_pred = best_model.predict(X_test)
        mae, rmse, r2 = evaluate_model(y_test, y_pred)
        
        results.append({
            'Model': name,
            'CV_RMSE (Train/Val)': val_rmse,
            'Test_MAE': mae,
            'Test_RMSE': rmse,
            'Test_R2': r2,
            'Best_Params': str(best_params)
        })
        print(f"{name} -> Test R2: {r2:.4f}, RMSE: {rmse:.2f}")

    # Save comparison
    df_results = pd.DataFrame(results)
    df_results.to_csv(os.path.join(TABLES_DIR, "model_comparison.csv"), index=False)
    
    # Select best model based on Test RMSE
    best_model_name = df_results.loc[df_results['Test_RMSE'].idxmin(), 'Model']
    print(f"\nBest model selected: {best_model_name}")
    final_model = best_models[best_model_name]
    
    # Save final model
    joblib.dump(final_model, os.path.join(MODELS_DIR, "best_yield_model.pkl"))
    
    # Generate historical predictions
    test_meta['predicted_yield'] = final_model.predict(X_test)
    test_meta['error'] = test_meta['predicted_yield'] - test_meta['yield_kg_per_ha']
    test_meta['model'] = best_model_name
    test_meta.to_csv(os.path.join(TABLES_DIR, "historical_predictions.csv"), index=False)
    
    # Subgroup Evaluation
    subgroup_results = []
    # Season
    for season in test_meta['season'].unique():
        sub = test_meta[test_meta['season'] == season]
        mae, rmse, r2 = evaluate_model(sub['yield_kg_per_ha'], sub['predicted_yield'])
        subgroup_results.append({'Group': f'Season: {season}', 'N': len(sub), 'MAE': mae, 'RMSE': rmse, 'R2': r2})
    
    # Top 3 and Bottom 3 districts by volume in test set
    districts = test_meta['district'].value_counts().head(6).index
    for district in districts:
        sub = test_meta[test_meta['district'] == district]
        if len(sub) > 5:
            mae, rmse, r2 = evaluate_model(sub['yield_kg_per_ha'], sub['predicted_yield'])
            subgroup_results.append({'Group': f'District: {district}', 'N': len(sub), 'MAE': mae, 'RMSE': rmse, 'R2': r2})
            
    pd.DataFrame(subgroup_results).to_csv(os.path.join(TABLES_DIR, "subgroup_evaluation.csv"), index=False)
    
    # Visualizations
    plt.figure(figsize=(10, 6))
    sns.scatterplot(x='yield_kg_per_ha', y='predicted_yield', hue='season', data=test_meta, alpha=0.7)
    plt.plot([0, 7000], [0, 7000], 'r--')
    plt.title("Actual vs Predicted Yield (2016-2024 Test Set)")
    plt.xlabel("Actual Yield (kg/ha)")
    plt.ylabel("Predicted Yield (kg/ha)")
    plt.tight_layout()
    plt.savefig(os.path.join(FIGURES_DIR, "actual_vs_predicted.png"), dpi=300)
    
    # Explainability (SHAP)
    print("\nGenerating SHAP explanations for tree model...")
    # Extract tree model and transformed data
    try:
        if best_model_name in ['Random Forest', 'XGBoost']:
            tree_model = final_model.named_steps['regressor']
            X_train_transformed = final_model.named_steps['preprocessor'].transform(X_train)
            
            # Get feature names
            num_cols = final_model.named_steps['preprocessor'].transformers_[0][2]
            cat_encoder = final_model.named_steps['preprocessor'].transformers_[1][1]
            cat_cols = cat_encoder.get_feature_names_out(['district']).tolist()
            feature_names = num_cols + cat_cols
            
            # Sample for SHAP to save time
            np.random.seed(SEED)
            sample_idx = np.random.choice(X_train_transformed.shape[0], 500, replace=False)
            X_sample = X_train_transformed[sample_idx]
            
            explainer = shap.TreeExplainer(tree_model)
            shap_values = explainer.shap_values(X_sample)
            
            plt.figure(figsize=(12, 8))
            shap.summary_plot(shap_values, X_sample, feature_names=feature_names, show=False)
            plt.tight_layout()
            plt.savefig(os.path.join(FIGURES_DIR, "shap_summary.png"), dpi=300)
            print("SHAP plot saved.")
    except Exception as e:
        print(f"Could not generate SHAP plot: {e}")

    print("\nPhase 4 ML Pipeline completed successfully.")

if __name__ == "__main__":
    main()
