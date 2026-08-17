import pandas as pd
import numpy as np
import joblib
import os
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from xgboost import XGBRegressor
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

def mean_absolute_percentage_error_safe(y_true, y_pred):
    y_true, y_pred = np.array(y_true), np.array(y_pred)
    non_zero_idx = y_true != 0
    if not np.any(non_zero_idx):
        return 0.0
    return np.mean(np.abs((y_true[non_zero_idx] - y_pred[non_zero_idx]) / y_true[non_zero_idx])) * 100

def verify_data(df):
    print("--- Phase 2: Verifying Data ---")
    print(f"Total Rows: {len(df)}")
    print(f"Total Unique Districts: {df['district'].nunique()}")
    print(f"Year Range: {df['year'].min()} - {df['year'].max()}")
    print(f"Target Missingness: {df['yield_kg_per_ha'].isna().sum()}")
    
    unique_combo = df[['district', 'year', 'season']].drop_duplicates()
    print(f"Unique district-year-season combinations: {len(unique_combo)} (matches total? {len(unique_combo) == len(df)})")
    
def main():
    df = pd.read_csv('data/processed/paddy_climate_master.csv')
    verify_data(df)
    
    # Feature engineering
    df['season_num'] = df['season'].map({'Maha': 0, 'Yala': 1})
    df['rainfall_mm_sq'] = df['rainfall_mm'] ** 2
    
    # Prepare data
    df_ready = df.dropna(subset=['yield_kg_per_ha']).copy()
    df_ready = df_ready.sort_values(by=['year', 'season_num', 'district']).reset_index(drop=True)
    
    features_num = ['year', 'season_num', 'rainfall_mm', 'rainfall_mm_sq', 
                    'oni_mean', 'oni_std', 'dmi_mean', 'dmi_std', 'oni_min', 'oni_max', 'dmi_min', 'dmi_max']
    features_cat = ['district']
    target = 'yield_kg_per_ha'
    
    train_mask = df_ready['year'] <= 2015
    test_mask = df_ready['year'] >= 2016
    
    X_train = df_ready.loc[train_mask, features_num + features_cat]
    y_train = df_ready.loc[train_mask, target]
    X_test = df_ready.loc[test_mask, features_num + features_cat]
    y_test = df_ready.loc[test_mask, target]
    
    # Phase 3 & 4 Preprocessing Pipeline
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), features_num),
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), features_cat)
        ])
        
    # Phase 5 Model
    xgb = XGBRegressor(
        n_estimators=200,
        max_depth=7,
        learning_rate=0.05,
        subsample=0.8,
        objective='reg:squarederror',
        random_state=42
    )
    
    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('regressor', xgb)
    ])
    
    # Train only on 1981-2015
    pipeline.fit(X_train, y_train)
    
    # Predict on unseen 2016-2024 test set
    y_pred = pipeline.predict(X_test)
    
    test_rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    test_mae = mean_absolute_error(y_test, y_pred)
    test_mape = mean_absolute_percentage_error_safe(y_test, y_pred)
    test_r2 = r2_score(y_test, y_pred)
    
    print("\n--- Phase 5: Candidate Model Metrics on 2016-2024 ---")
    print(f"Test RMSE: {test_rmse:.2f}")
    print(f"Test MAE: {test_mae:.2f}")
    print(f"Test MAPE: {test_mape:.2f}%")
    print(f"Test R2: {test_r2:.4f}")
    
    os.makedirs('models', exist_ok=True)
    joblib.dump(pipeline, 'models/best_yield_model_candidate.pkl')
    print("\nCandidate pipeline saved to models/best_yield_model_candidate.pkl")

if __name__ == '__main__':
    main()
