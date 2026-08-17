import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import os
from sklearn.ensemble import ExtraTreesRegressor

os.makedirs('docs/figures/feature_engineering', exist_ok=True)
os.makedirs('docs/figures/model_comparison', exist_ok=True)
sns.set_theme(style="whitegrid", context="paper")

def plot_mape_and_cv():
    df = pd.read_csv('docs/model_comparison_results.csv')
    
    # 1. MAPE comparison
    plt.figure(figsize=(10, 6))
    df_sorted = df.sort_values(by='Test_MAPE')
    sns.barplot(x='Test_MAPE', y='Model', data=df_sorted, palette='Oranges_r')
    plt.title('Test MAPE (%) Comparison (Lower is Better)')
    plt.xlabel('Test MAPE (%)')
    plt.tight_layout()
    plt.savefig('docs/figures/model_comparison/mape_comparison.png', dpi=300)
    plt.close()
    
    # 2. CV RMSE with Std
    plt.figure(figsize=(10, 6))
    df_sorted_cv = df.sort_values(by='CV_Mean_RMSE')
    ax = sns.barplot(x='CV_Mean_RMSE', y='Model', data=df_sorted_cv, palette='Blues_r')
    
    for i, model in enumerate(df_sorted_cv['Model']):
        mean_val = df_sorted_cv.loc[df_sorted_cv['Model'] == model, 'CV_Mean_RMSE'].values[0]
        std_val = df_sorted_cv.loc[df_sorted_cv['Model'] == model, 'CV_Std_RMSE'].values[0]
        ax.errorbar(mean_val, i, xerr=std_val, fmt='none', c='black', capsize=5)
        
    plt.title('Mean CV RMSE with ±1 Std. Dev. (Lower is Better)')
    plt.xlabel('CV Mean RMSE (kg/ha)')
    plt.tight_layout()
    plt.savefig('docs/figures/model_comparison/cv_rmse_with_std.png', dpi=300)
    plt.close()

def plot_baseline_vs_engineered():
    plt.figure(figsize=(6, 5))
    labels = ['Baseline (13 features)', 'Engineered (+4 interactions)']
    values = [659.80, 655.26]
    
    ax = sns.barplot(x=labels, y=values, palette=['#cbd5e1', '#3b82f6'])
    plt.title('CV RMSE: Baseline vs Engineered Features', fontsize=14)
    plt.ylabel('CV Mean RMSE (kg/ha)')
    
    # Add text annotation
    plt.text(0.5, 650, f"Marginal Improvement: 4.55 kg/ha", ha='center', va='bottom', fontsize=11, color='black', bbox=dict(facecolor='white', alpha=0.8, edgecolor='none'))
    
    plt.ylim(640, 670)
    plt.tight_layout()
    plt.savefig('docs/figures/feature_engineering/baseline_vs_engineered_cv_rmse.png', dpi=300)
    plt.close()

def plot_feature_importance():
    # Load data
    df = pd.read_csv('data/processed/paddy_climate_master.csv')
    df['season_num'] = df['season'].map({'Maha': 0, 'Yala': 1})
    df['rainfall_mm_sq'] = df['rainfall_mm'] ** 2
    
    df_train = df[df['year'] <= 2015].dropna(subset=['yield_kg_per_ha']).copy()
    
    features_num = ['year', 'season_num', 'rainfall_mm', 'rainfall_mm_sq', 
                    'oni_mean', 'oni_std', 'dmi_mean', 'dmi_std', 'oni_min', 'oni_max', 'dmi_min', 'dmi_max']
    
    # We will compute permutation or direct tree importance.
    # To keep it simple and interpretable, we will train Extra Trees on numeric features only or one-hot encode.
    # We'll use one-hot encoding for district.
    districts = pd.get_dummies(df_train['district'], prefix='district')
    X_train = pd.concat([df_train[features_num], districts], axis=1)
    y_train = df_train['yield_kg_per_ha']
    
    model = ExtraTreesRegressor(n_estimators=300, min_samples_split=10, max_depth=20, random_state=42)
    model.fit(X_train, y_train)
    
    importances = model.feature_importances_
    
    # Group district importances together for clarity if requested, but better to show top 15 features
    feature_names = X_train.columns
    imp_df = pd.DataFrame({'Feature': feature_names, 'Importance': importances})
    imp_df = imp_df.sort_values(by='Importance', ascending=False).head(15)
    
    plt.figure(figsize=(10, 8))
    sns.barplot(x='Importance', y='Feature', data=imp_df, palette='viridis')
    plt.title('Top 15 Feature Importances (Extra Trees Regressor)', fontsize=14)
    plt.xlabel('Gini Importance')
    plt.tight_layout()
    plt.savefig('docs/figures/feature_engineering/feature_importance.png', dpi=300)
    plt.close()

if __name__ == "__main__":
    plot_mape_and_cv()
    plot_baseline_vs_engineered()
    plot_feature_importance()
    print("Missing figures generated.")
