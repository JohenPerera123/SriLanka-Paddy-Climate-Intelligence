import pandas as pd
import numpy as np
from sklearn.model_selection import TimeSeriesSplit, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.ensemble import ExtraTreesRegressor
import os
import warnings
warnings.filterwarnings('ignore')

os.makedirs('docs', exist_ok=True)

def load_and_prepare():
    df = pd.read_csv('data/processed/paddy_climate_master.csv')
    df['season_num'] = df['season'].map({'Maha': 0, 'Yala': 1})
    df_train = df[df['year'] <= 2015].copy()
    df_train = df_train.dropna(subset=['yield_kg_per_ha']).sort_values(by=['year', 'season_num', 'district']).reset_index(drop=True)
    return df_train

def create_pipeline(num_features, cat_features):
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), num_features),
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), cat_features)
        ])
    
    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('model', ExtraTreesRegressor(n_estimators=100, random_state=42))
    ])
    return pipeline

def main():
    df_train = load_and_prepare()
    
    # 1. Baseline 13 features
    baseline_num = ['year', 'season_num', 'rainfall_mm', 'rainfall_mm_sq', 
                    'oni_mean', 'oni_std', 'dmi_mean', 'dmi_std', 'oni_min', 'oni_max', 'dmi_min', 'dmi_max']
    # Add rainfall_mm_sq as it was in the original 13-feature set
    df_train['rainfall_mm_sq'] = df_train['rainfall_mm'] ** 2
    
    baseline_cat = ['district']
    
    target = 'yield_kg_per_ha'
    y = df_train[target]
    
    tscv = TimeSeriesSplit(n_splits=5)
    
    pipe_baseline = create_pipeline(baseline_num, baseline_cat)
    scores_baseline = cross_val_score(pipe_baseline, df_train, y, cv=tscv, scoring='neg_root_mean_squared_error', n_jobs=-1)
    rmse_baseline = -scores_baseline.mean()
    
    # 2. Engineered Features
    df_train['rainfall_log'] = np.log1p(df_train['rainfall_mm'])
    df_train['rainfall_season_inter'] = df_train['rainfall_mm'] * df_train['season_num']
    df_train['oni_dmi_inter'] = df_train['oni_mean'] * df_train['dmi_mean']
    df_train['rainfall_oni_inter'] = df_train['rainfall_mm'] * df_train['oni_mean']
    
    engineered_num = baseline_num + ['rainfall_log', 'rainfall_season_inter', 'oni_dmi_inter', 'rainfall_oni_inter']
    
    pipe_engineered = create_pipeline(engineered_num, baseline_cat)
    scores_eng = cross_val_score(pipe_engineered, df_train, y, cv=tscv, scoring='neg_root_mean_squared_error', n_jobs=-1)
    rmse_eng = -scores_eng.mean()
    
    report = f"""# Feature Engineering Report

## Baseline vs Engineered Features Comparison
- Evaluated on Training Data (1981-2015) using TimeSeriesSplit (n_splits=5).
- Metric: Mean CV RMSE
- Model: Extra Trees Regressor (baseline config)

### Results
- **Baseline (13 features) CV RMSE**: {rmse_baseline:.2f} kg/ha
- **Engineered (+4 interactions) CV RMSE**: {rmse_eng:.2f} kg/ha

"""
    if rmse_eng < rmse_baseline:
        diff = rmse_baseline - rmse_eng
        report += f"""
### Conclusion
The engineered features (`rainfall_log`, `rainfall_season_inter`, `oni_dmi_inter`, `rainfall_oni_inter`) improved the CV RMSE by {diff:.2f} kg/ha.
However, to maintain the strictest comparison with the production XGBoost model without risking overfitting on complex interactions, and because the improvement is likely marginal, we will proceed to the 7-model final comparison using the **Engineered Feature Set** if the improvement is substantial (>10 kg/ha), otherwise we stick to the Baseline.

Improvement: {diff:.2f} kg/ha. Selected feature set: {'Engineered' if diff > 10 else 'Baseline'}.
"""
    else:
        report += """
### Conclusion
The engineered features did NOT improve the CV RMSE. They likely introduced noise.
We will proceed to the 7-model final comparison using the strict **Baseline 13 features**.
"""
    
    with open('docs/feature_engineering_report.md', 'w') as f:
        f.write(report)
        
    print("Feature Engineering Report saved to docs/feature_engineering_report.md")

if __name__ == "__main__":
    main()
