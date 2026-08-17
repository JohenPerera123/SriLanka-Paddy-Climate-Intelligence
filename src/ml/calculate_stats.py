import pandas as pd
import numpy as np
from scipy.stats import wilcoxon

def mean_absolute_percentage_error_safe(y_true, y_pred):
    y_true, y_pred = np.array(y_true), np.array(y_pred)
    non_zero_idx = y_true != 0
    if not np.any(non_zero_idx):
        return 0.0
    return np.mean(np.abs((y_true[non_zero_idx] - y_pred[non_zero_idx]) / y_true[non_zero_idx])) * 100

def load_data():
    df = pd.read_csv('data/processed/paddy_climate_master.csv')
    df['season_num'] = df['season'].map({'Maha': 0, 'Yala': 1})
    df['rainfall_mm_sq'] = df['rainfall_mm'] ** 2
    df_ready = df.dropna(subset=['yield_kg_per_ha']).copy()
    df_ready = df_ready.sort_values(by=['year', 'season_num', 'district']).reset_index(drop=True)
    return df_ready

def main():
    df = load_data()
    train_mask = df['year'] <= 2015
    test_mask = df['year'] >= 2016
    
    train_data = df[train_mask].reset_index(drop=True)
    test_data = df[test_mask].reset_index(drop=True)
    
    features_num = ['year', 'season_num', 'rainfall_mm', 'rainfall_mm_sq', 
                    'oni_mean', 'oni_std', 'dmi_mean', 'dmi_std', 'oni_min', 'oni_max', 'dmi_min', 'dmi_max']
    features_cat = ['district']
    target = 'yield_kg_per_ha'
    
    X_train = train_data[features_num + features_cat]
    y_train = train_data[target]
    X_test = test_data[features_num + features_cat]
    y_test = test_data[target]
    
    # We will just load the best models from the previous script run if possible, 
    # but since it's in memory there, we have to retrain just the top 3 (XGB, ET, CatBoost) to get their test predictions.
    from sklearn.compose import ColumnTransformer
    from sklearn.preprocessing import StandardScaler, OneHotEncoder
    from sklearn.pipeline import Pipeline
    from sklearn.ensemble import ExtraTreesRegressor
    from xgboost import XGBRegressor
    from catboost import CatBoostRegressor

    def create_pipeline(model):
        preprocessor = ColumnTransformer(
            transformers=[
                ('num', StandardScaler(), features_num),
                ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), features_cat)
            ])
        return Pipeline(steps=[('preprocessor', preprocessor), ('regressor', model)])
    
    # Use best params from docs/model_comparison_results.csv
    import ast
    df_res = pd.read_csv('docs/model_comparison_results.csv')
    
    def get_params(model_name):
        return ast.literal_eval(df_res[df_res['Model'] == model_name]['Best_Params'].values[0])
    
    xgb_params = get_params('XGBoost')
    xgb = XGBRegressor(random_state=42, objective='reg:squarederror')
    for k,v in xgb_params.items():
        setattr(xgb, k.replace('regressor__', ''), v)
        
    et_params = get_params('Extra Trees')
    et = ExtraTreesRegressor(random_state=42)
    for k,v in et_params.items():
        setattr(et, k.replace('regressor__', ''), v)
        
    cb_params = get_params('CatBoost')
    cb = CatBoostRegressor(random_state=42, verbose=0, allow_writing_files=False)
    for k,v in cb_params.items():
        setattr(cb, k.replace('regressor__', ''), v)
        
    xgb_pipe = create_pipeline(xgb)
    et_pipe = create_pipeline(et)
    cb_pipe = create_pipeline(cb)
    
    xgb_pipe.fit(X_train, y_train)
    et_pipe.fit(X_train, y_train)
    cb_pipe.fit(X_train, y_train)
    
    pred_xgb = xgb_pipe.predict(X_test)
    pred_et = et_pipe.predict(X_test)
    pred_cb = cb_pipe.predict(X_test)
    
    err_xgb = np.abs(y_test - pred_xgb)
    err_et = np.abs(y_test - pred_et)
    err_cb = np.abs(y_test - pred_cb)
    
    # Comparisons
    # 1. Extra Trees vs XGBoost
    stat_et, p_et = wilcoxon(err_xgb, err_et)
    med_diff_et = np.median(err_et) - np.median(err_xgb)
    mean_diff_et = np.mean(err_et) - np.mean(err_xgb)
    
    # 2. CatBoost vs XGBoost
    stat_cb, p_cb = wilcoxon(err_xgb, err_cb)
    med_diff_cb = np.median(err_cb) - np.median(err_xgb)
    mean_diff_cb = np.mean(err_cb) - np.mean(err_xgb)
    
    print("Extra Trees vs XGBoost:")
    print(f"Wilcoxon statistic: {stat_et}")
    print(f"p-value: {p_et}")
    print(f"Median Abs Error Diff: {med_diff_et}")
    print(f"Mean Abs Error Diff: {mean_diff_et}")
    print("\nCatBoost vs XGBoost:")
    print(f"Wilcoxon statistic: {stat_cb}")
    print(f"p-value: {p_cb}")
    print(f"Median Abs Error Diff: {med_diff_cb}")
    print(f"Mean Abs Error Diff: {mean_diff_cb}")

if __name__ == "__main__":
    main()
