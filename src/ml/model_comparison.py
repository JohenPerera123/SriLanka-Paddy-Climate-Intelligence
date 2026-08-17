import os
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
import shap

from sklearn.model_selection import TimeSeriesSplit, RandomizedSearchCV
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, ExtraTreesRegressor
from xgboost import XGBRegressor
from catboost import CatBoostRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

# Paths
BASE_DIR = "c:/SriLanka-Paddy-Climate-Intelligence/"
DATA_PATH = os.path.join(BASE_DIR, "data/processed/paddy_climate_master.csv")
DOCS_DIR = os.path.join(BASE_DIR, "docs")
FIGURES_DIR = os.path.join(DOCS_DIR, "figures", "model_comparison")

os.makedirs(FIGURES_DIR, exist_ok=True)

# Random Seed for reproducibility
SEED = 42
np.random.seed(SEED)

def mean_absolute_percentage_error_safe(y_true, y_pred):
    y_true, y_pred = np.array(y_true), np.array(y_pred)
    non_zero_idx = y_true != 0
    if not np.any(non_zero_idx):
        return 0.0
    return np.mean(np.abs((y_true[non_zero_idx] - y_pred[non_zero_idx]) / y_true[non_zero_idx])) * 100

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
    
    return X_train, y_train, X_test, y_test, test_meta, features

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
    mape = mean_absolute_percentage_error_safe(y_true, y_pred)
    return mae, rmse, r2, mape

def main():
    print("Loading and preparing data...")
    X_train, y_train, X_test, y_test, test_meta, feature_names_raw = prepare_data()
    
    print(f"Training set: {X_train.shape[0]} rows (1981-2015)")
    print(f"Test set: {X_test.shape[0]} rows (2016-2024)")
    
    preprocessor = get_preprocessor()
    tscv = TimeSeriesSplit(n_splits=5)
    
    models = {
        'Linear Regression': LinearRegression(),
        'Ridge Regression': Ridge(random_state=SEED),
        'Random Forest': RandomForestRegressor(random_state=SEED),
        'Extra Trees': ExtraTreesRegressor(random_state=SEED),
        'Gradient Boosting': GradientBoostingRegressor(random_state=SEED),
        'XGBoost': XGBRegressor(random_state=SEED, n_jobs=-1, objective='reg:squarederror'),
        'CatBoost': CatBoostRegressor(random_state=SEED, verbose=0, allow_writing_files=False)
    }
    
    param_grids = {
        'Linear Regression': {},
        'Ridge Regression': {
            'regressor__alpha': [0.1, 1.0, 10.0, 100.0]
        },
        'Random Forest': {
            'regressor__n_estimators': [100, 200, 300],
            'regressor__max_depth': [None, 10, 20, 30],
            'regressor__min_samples_split': [2, 5, 10]
        },
        'Extra Trees': {
            'regressor__n_estimators': [100, 200, 300],
            'regressor__max_depth': [None, 10, 20, 30],
            'regressor__min_samples_split': [2, 5, 10]
        },
        'Gradient Boosting': {
            'regressor__n_estimators': [100, 200, 300],
            'regressor__max_depth': [3, 5, 7],
            'regressor__learning_rate': [0.01, 0.05, 0.1]
        },
        'XGBoost': {
            'regressor__n_estimators': [100, 200, 300],
            'regressor__max_depth': [3, 5, 7],
            'regressor__learning_rate': [0.01, 0.05, 0.1],
            'regressor__subsample': [0.8, 1.0]
        },
        'CatBoost': {
            'regressor__iterations': [100, 200, 300],
            'regressor__depth': [4, 6, 8],
            'regressor__learning_rate': [0.01, 0.05, 0.1]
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
        
        cv_mean_rmse = 0.0
        cv_std_rmse = 0.0
        
        if param_grids[name]:
            search = RandomizedSearchCV(
                pipeline, param_distributions=param_grids[name], 
                n_iter=10, cv=tscv, scoring='neg_root_mean_squared_error',
                random_state=SEED, n_jobs=-1
            )
            search.fit(X_train, y_train)
            best_model = search.best_estimator_
            best_params = search.best_params_
            
            # The score is neg_root_mean_squared_error, so we negate it to get RMSE
            cv_mean_rmse = -search.cv_results_['mean_test_score'][search.best_index_]
            cv_std_rmse = search.cv_results_['std_test_score'][search.best_index_]
        else:
            # Manually calculate CV for LinearRegression
            from sklearn.model_selection import cross_validate
            cv_res = cross_validate(pipeline, X_train, y_train, cv=tscv, scoring='neg_root_mean_squared_error', n_jobs=-1)
            cv_mean_rmse = -np.mean(cv_res['test_score'])
            cv_std_rmse = np.std(cv_res['test_score'])
            
            pipeline.fit(X_train, y_train)
            best_model = pipeline
            best_params = {}
            
        best_models[name] = best_model
        
        # Test Evaluation
        y_pred = best_model.predict(X_test)
        mae, rmse, r2, mape = evaluate_model(y_test, y_pred)
        
        results.append({
            'Model': name,
            'CV_Mean_RMSE': cv_mean_rmse,
            'CV_Std_RMSE': cv_std_rmse,
            'Test_R2': r2,
            'Test_RMSE': rmse,
            'Test_MAE': mae,
            'Test_MAPE': mape,
            'Best_Params': str(best_params)
        })
        print(f"{name} -> CV RMSE: {cv_mean_rmse:.2f} (±{cv_std_rmse:.2f}) | Test RMSE: {rmse:.2f}")

    df_results = pd.DataFrame(results)
    df_results.to_csv(os.path.join(DOCS_DIR, "model_comparison_results.csv"), index=False)
    
    # Select best model strictly based on CV Mean RMSE
    best_model_name = df_results.loc[df_results['CV_Mean_RMSE'].idxmin(), 'Model']
    print(f"\nBest model selected based on CV Mean RMSE: {best_model_name}")
    
    final_model = best_models[best_model_name]
    final_y_pred = final_model.predict(X_test)
    
    sns.set_theme(style="whitegrid")
    
    # R2 Comparison Plot
    plt.figure(figsize=(10, 6))
    sns.barplot(x='Test_R2', y='Model', data=df_results.sort_values('Test_R2', ascending=False), palette='viridis')
    plt.title('Model Comparison: Test R² (Explained Variance)')
    plt.xlabel('Test R² Score')
    plt.ylabel('Model')
    plt.tight_layout()
    plt.savefig(os.path.join(FIGURES_DIR, "r2_comparison.png"), dpi=300)
    
    # RMSE Comparison Plot (CV vs Test)
    plt.figure(figsize=(12, 6))
    df_melt = pd.melt(df_results, id_vars=['Model'], value_vars=['CV_Mean_RMSE', 'Test_RMSE'], var_name='Metric', value_name='RMSE')
    sns.barplot(x='RMSE', y='Model', hue='Metric', data=df_melt, palette='magma')
    plt.title('Model Comparison: RMSE (kg/ha)')
    plt.xlabel('RMSE (kg/ha)')
    plt.ylabel('Model')
    plt.legend(title='Evaluation Phase')
    plt.tight_layout()
    plt.savefig(os.path.join(FIGURES_DIR, "rmse_comparison.png"), dpi=300)
    
    # Actual vs Predicted (Best Model)
    test_meta['predicted_yield'] = final_y_pred
    plt.figure(figsize=(10, 6))
    sns.scatterplot(x='yield_kg_per_ha', y='predicted_yield', hue='season', data=test_meta, alpha=0.7)
    max_val = max(test_meta['yield_kg_per_ha'].max(), test_meta['predicted_yield'].max())
    plt.plot([0, max_val], [0, max_val], 'r--')
    plt.title(f"Actual vs Predicted Yield ({best_model_name}) - 2016-2024 Test Set")
    plt.xlabel("Actual Yield (kg/ha)")
    plt.ylabel("Predicted Yield (kg/ha)")
    plt.tight_layout()
    plt.savefig(os.path.join(FIGURES_DIR, f"{best_model_name.replace(' ', '_').lower()}_actual_vs_predicted.png"), dpi=300)
    
    # Residual Plot (Best Model)
    test_meta['residuals'] = test_meta['yield_kg_per_ha'] - test_meta['predicted_yield']
    plt.figure(figsize=(10, 6))
    sns.scatterplot(x='predicted_yield', y='residuals', hue='season', data=test_meta, alpha=0.7)
    plt.axhline(y=0, color='r', linestyle='--')
    plt.title(f"Residual Plot ({best_model_name})")
    plt.xlabel("Predicted Yield (kg/ha)")
    plt.ylabel("Residuals (Actual - Predicted)")
    plt.tight_layout()
    plt.savefig(os.path.join(FIGURES_DIR, f"{best_model_name.replace(' ', '_').lower()}_residuals.png"), dpi=300)
    
    # SHAP for winning tree-based model
    print(f"\nGenerating SHAP feature importance for {best_model_name}...")
    if best_model_name in ['Random Forest', 'Extra Trees', 'Gradient Boosting', 'XGBoost', 'CatBoost']:
        try:
            tree_model = final_model.named_steps['regressor']
            X_train_transformed = final_model.named_steps['preprocessor'].transform(X_train)
            
            num_cols = final_model.named_steps['preprocessor'].transformers_[0][2]
            cat_encoder = final_model.named_steps['preprocessor'].transformers_[1][1]
            cat_cols = cat_encoder.get_feature_names_out(['district']).tolist()
            feature_names = num_cols + cat_cols
            
            np.random.seed(SEED)
            sample_idx = np.random.choice(X_train_transformed.shape[0], min(500, X_train_transformed.shape[0]), replace=False)
            X_sample = X_train_transformed[sample_idx]
            
            explainer = shap.TreeExplainer(tree_model)
            shap_values = explainer.shap_values(X_sample)
            
            plt.figure(figsize=(12, 8))
            shap.summary_plot(shap_values, X_sample, feature_names=feature_names, show=False)
            plt.title(f"{best_model_name} Model-Derived Feature Importance (SHAP)")
            plt.tight_layout()
            plt.savefig(os.path.join(FIGURES_DIR, f"{best_model_name.replace(' ', '_').lower()}_shap_summary.png"), dpi=300)
            print(f"{best_model_name} SHAP plot saved.")
        except Exception as e:
            print(f"Could not generate SHAP plot: {e}")
    else:
        print(f"Skipping SHAP. {best_model_name} is not a supported tree model for this quick SHAP setup.")

    # Generate Markdown Report
    report_content = f"""# ML Model Comparison Experiment Report

## 1. Objective
To rigorously compare 7 machine learning regression algorithms using the exact same chronological train/test split, feature set, and preprocessing strategy to determine the best-performing model for paddy yield prediction in Sri Lanka.

## 2. Dataset & Chronological Split
- **Dataset:** `paddy_climate_master.csv`
- **Train Period:** 1981-2015 (used for Cross-Validation and Model Selection)
- **Test Period:** 2016-2024 (unseen final evaluation)
- **Target Variable:** `yield_kg_per_ha`

## 3. Feature Set
The exact same 13 features used in the original XGBoost pipeline were utilized:
`district`, `year`, `season_num`, `rainfall_mm`, `rainfall_mm_sq`, `oni_mean`, `oni_std`, `dmi_mean`, `dmi_std`, `oni_min`, `oni_max`, `dmi_min`, `dmi_max`.

## 4. Preprocessing
- **Categorical:** `district` (OneHotEncoder)
- **Numerical:** StandardScaler applied to all numerical features.
- Preprocessing was strictly fitted only on the training set.

## 5. Models Evaluated
1. Linear Regression
2. Ridge Regression
3. Random Forest Regressor
4. Extra Trees Regressor
5. Gradient Boosting Regressor
6. XGBoost Regressor
7. CatBoost Regressor

## 6. Hyperparameter Tuning & Cross-Validation
- **Strategy:** `TimeSeriesSplit(n_splits=5)` on the training data.
- **Search Method:** `RandomizedSearchCV` (10 iterations) aiming to minimize CV RMSE.
- The test set was kept completely unseen during tuning.

## 7. Model Selection
Model selection was strictly based on **CV Mean RMSE** on the 1981-2015 training set. 
**Selected Model:** {best_model_name}

## 8. Results Table

| Model | CV Mean RMSE (±Std) | Test RMSE | Test MAE | Test MAPE (%) | Test R² |
|---|---|---|---|---|---|
"""
    # Sort df by CV RMSE ascending
    df_results_sorted = df_results.sort_values('CV_Mean_RMSE')
    for index, row in df_results_sorted.iterrows():
        report_content += f"| {row['Model']} | {row['CV_Mean_RMSE']:.2f} (±{row['CV_Std_RMSE']:.2f}) | {row['Test_RMSE']:.2f} | {row['Test_MAE']:.2f} | {row['Test_MAPE']:.2f} | {row['Test_R2']:.4f} |\n"
    
    xgboost_test_rmse = df_results.loc[df_results['Model'] == 'XGBoost', 'Test_RMSE'].values[0]
    best_test_rmse = df_results.loc[df_results['Model'] == best_model_name, 'Test_RMSE'].values[0]

    report_content += f"""
## 9. Conclusion & Recommendation
Based on the **CV Mean RMSE**, the best performing candidate model is **{best_model_name}**.
On the final unseen 2016-2024 test set, {best_model_name} achieved an RMSE of {best_test_rmse:.2f} kg/ha.
The existing production model, XGBoost, achieved a Test RMSE of {xgboost_test_rmse:.2f} kg/ha.
"""
    
    with open(os.path.join(DOCS_DIR, "model_comparison_report.md"), "w", encoding="utf-8") as f:
        f.write(report_content)

    print("\nExperiment completed successfully.")

if __name__ == "__main__":
    main()
