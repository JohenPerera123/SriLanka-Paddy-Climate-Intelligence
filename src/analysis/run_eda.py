import pandas as pd
import numpy as np
import os
import matplotlib.pyplot as plt
import seaborn as sns
from scipy import stats
import statsmodels.api as sm

# Set seaborn style for publication quality
sns.set_theme(style="whitegrid", font_scale=1.1)

# Paths
base_dir = "c:/SriLanka-Paddy-Climate-Intelligence/"
data_path = os.path.join(base_dir, "data/processed/paddy_climate_master.csv")
reports_dir = os.path.join(base_dir, "reports/phase3")
tables_dir = os.path.join(reports_dir, "tables")
figures_dir = os.path.join(reports_dir, "figures")

# Ensure directories exist
os.makedirs(tables_dir, exist_ok=True)
os.makedirs(figures_dir, exist_ok=True)

def verify_dataset(df):
    assert df.shape == (2200, 13), f"Unexpected shape: {df.shape}"
    assert len(df['district'].unique()) == 25, "Unexpected number of districts"
    assert set(df['season'].unique()) == {'Maha', 'Yala'}, "Unexpected seasons"
    assert df['year'].min() == 1981 and df['year'].max() == 2024, "Unexpected year range"
    assert df['yield_kg_per_ha'].isna().sum() == 73, "Unexpected number of missing yield values"
    print("Dataset verified successfully.")

def descriptive_statistics(df):
    cols = ['yield_kg_per_ha', 'rainfall_mm', 'oni_mean', 'oni_std', 'oni_min', 'oni_max', 'dmi_mean', 'dmi_std', 'dmi_min', 'dmi_max']
    
    # Global stats
    global_stats = []
    for c in cols:
        series = df[c].dropna()
        global_stats.append({
            'variable': c,
            'count': len(series),
            'mean': series.mean(),
            'median': series.median(),
            'std': series.std(),
            'min': series.min(),
            'max': series.max(),
            'cv': series.std() / series.mean() if series.mean() != 0 else np.nan
        })
    pd.DataFrame(global_stats).to_csv(os.path.join(tables_dir, "global_summary_stats.csv"), index=False)
    
    # District stats
    district_stats = df.groupby('district')[cols].agg(['count', 'mean', 'median', 'std', 'min', 'max']).reset_index()
    # Flatten multi-level columns
    district_stats.columns = ['_'.join(col).strip('_') for col in district_stats.columns.values]
    district_stats.to_csv(os.path.join(tables_dir, "district_summary_stats.csv"), index=False)
    
    # Season stats
    season_stats = df.groupby('season')[cols].agg(['count', 'mean', 'median', 'std', 'min', 'max']).reset_index()
    season_stats.columns = ['_'.join(col).strip('_') for col in season_stats.columns.values]
    season_stats.to_csv(os.path.join(tables_dir, "season_comparison.csv"), index=False)
    print("Descriptive statistics saved.")

def outlier_analysis(df):
    cols = ['yield_kg_per_ha', 'rainfall_mm', 'oni_mean', 'dmi_mean']
    outliers = []
    
    for c in cols:
        series = df[c].dropna()
        q1 = series.quantile(0.25)
        q3 = series.quantile(0.75)
        iqr = q3 - q1
        lower_bound = q1 - 1.5 * iqr
        upper_bound = q3 + 1.5 * iqr
        
        outlier_rows = df[(df[c] < lower_bound) | (df[c] > upper_bound)]
        for _, row in outlier_rows.iterrows():
            outliers.append({
                'variable': c,
                'district': row['district'],
                'season': row['season'],
                'year': row['year'],
                'value': row[c],
                'q1': q1,
                'q3': q3,
                'iqr': iqr,
                'lower_bound': lower_bound,
                'upper_bound': upper_bound
            })
    
    pd.DataFrame(outliers).to_csv(os.path.join(tables_dir, "outliers_log.csv"), index=False)
    print(f"Outlier analysis saved. {len(outliers)} outliers detected (kept in dataset).")

def correlation_analysis(df):
    target = 'yield_kg_per_ha'
    features = ['rainfall_mm', 'oni_mean', 'oni_std', 'dmi_mean', 'dmi_std']
    
    # Global correlation
    global_corr = []
    df_clean = df.dropna(subset=[target])
    for f in features:
        # Pearson
        r, p = stats.pearsonr(df_clean[f], df_clean[target])
        # Spearman
        rho, p_s = stats.spearmanr(df_clean[f], df_clean[target])
        global_corr.append({
            'feature': f,
            'target': target,
            'n': len(df_clean),
            'pearson_r': r,
            'pearson_p': p,
            'spearman_rho': rho,
            'spearman_p': p_s
        })
    pd.DataFrame(global_corr).to_csv(os.path.join(tables_dir, "global_correlations.csv"), index=False)
    
    # District-level correlation
    district_corr = []
    for district in df['district'].unique():
        df_dist = df_clean[df_clean['district'] == district]
        for f in features:
            if len(df_dist) > 5:  # ensure enough samples
                r, p = stats.pearsonr(df_dist[f], df_dist[target])
                rho, p_s = stats.spearmanr(df_dist[f], df_dist[target])
                district_corr.append({
                    'district': district,
                    'feature': f,
                    'target': target,
                    'n': len(df_dist),
                    'pearson_r': r,
                    'pearson_p': p,
                    'spearman_rho': rho,
                    'spearman_p': p_s
                })
    pd.DataFrame(district_corr).to_csv(os.path.join(tables_dir, "district_correlations.csv"), index=False)
    print("Correlation analysis saved.")

def temporal_trends(df):
    variables = ['yield_kg_per_ha', 'rainfall_mm', 'oni_mean', 'dmi_mean']
    trends = []
    
    # Global trends
    for v in variables:
        df_clean = df[['year', v]].dropna()
        X = sm.add_constant(df_clean['year'])
        y = df_clean[v]
        model = sm.OLS(y, X).fit()
        
        trends.append({
            'variable': v,
            'level': 'Global',
            'slope': model.params['year'],
            'intercept': model.params['const'],
            'r2': model.rsquared,
            'p_value': model.pvalues['year'],
            'std_error': model.bse['year'],
            'trend_direction': 'Positive' if model.params['year'] > 0 else 'Negative',
            'significant_at_0.05': model.pvalues['year'] < 0.05
        })
        
    pd.DataFrame(trends).to_csv(os.path.join(tables_dir, "temporal_trends.csv"), index=False)
    print("Temporal trends analysis saved.")

def generate_visualizations(df):
    # A. Distribution plots
    fig, axes = plt.subplots(2, 2, figsize=(14, 10))
    sns.histplot(df['yield_kg_per_ha'], kde=True, ax=axes[0,0], color='skyblue').set_title("Yield Distribution (kg/ha)")
    sns.histplot(df['rainfall_mm'], kde=True, ax=axes[0,1], color='teal').set_title("Rainfall Distribution (mm)")
    sns.histplot(df['oni_mean'], kde=True, ax=axes[1,0], color='coral').set_title("ONI Mean Distribution")
    sns.histplot(df['dmi_mean'], kde=True, ax=axes[1,1], color='purple').set_title("DMI Mean Distribution")
    plt.tight_layout()
    plt.savefig(os.path.join(figures_dir, "1_distributions.png"), dpi=300)
    plt.close()

    # B. Boxplots
    plt.figure(figsize=(16, 6))
    sns.boxplot(x='district', y='yield_kg_per_ha', data=df, palette='viridis')
    plt.xticks(rotation=90)
    plt.title("Yield by District")
    plt.tight_layout()
    plt.savefig(os.path.join(figures_dir, "2_yield_by_district.png"), dpi=300)
    plt.close()

    plt.figure(figsize=(8, 6))
    sns.boxplot(x='season', y='yield_kg_per_ha', data=df, palette='Set2')
    plt.title("Yield by Season")
    plt.tight_layout()
    plt.savefig(os.path.join(figures_dir, "3_yield_by_season.png"), dpi=300)
    plt.close()

    # C. Time-series
    fig, axes = plt.subplots(4, 1, figsize=(14, 16), sharex=True)
    sns.lineplot(x='year', y='yield_kg_per_ha', hue='season', data=df, ax=axes[0]).set_title("Yield Over Time")
    sns.lineplot(x='year', y='rainfall_mm', hue='season', data=df, ax=axes[1]).set_title("Rainfall Over Time")
    sns.lineplot(x='year', y='oni_mean', hue='season', data=df, ax=axes[2]).set_title("ONI Mean Over Time")
    sns.lineplot(x='year', y='dmi_mean', hue='season', data=df, ax=axes[3]).set_title("DMI Mean Over Time")
    plt.tight_layout()
    plt.savefig(os.path.join(figures_dir, "4_time_series.png"), dpi=300)
    plt.close()

    # D. Scatter plots with regression lines
    df_clean = df.dropna(subset=['yield_kg_per_ha'])
    fig, axes = plt.subplots(1, 3, figsize=(18, 5))
    sns.regplot(x='rainfall_mm', y='yield_kg_per_ha', data=df_clean, ax=axes[0], scatter_kws={'alpha':0.3}).set_title("Yield vs Rainfall")
    sns.regplot(x='oni_mean', y='yield_kg_per_ha', data=df_clean, ax=axes[1], scatter_kws={'alpha':0.3}).set_title("Yield vs ONI")
    sns.regplot(x='dmi_mean', y='yield_kg_per_ha', data=df_clean, ax=axes[2], scatter_kws={'alpha':0.3}).set_title("Yield vs DMI")
    plt.tight_layout()
    plt.savefig(os.path.join(figures_dir, "5_scatter_regression.png"), dpi=300)
    plt.close()

    # E. Correlation heatmaps
    plt.figure(figsize=(10, 8))
    corr_cols = ['yield_kg_per_ha', 'rainfall_mm', 'oni_mean', 'oni_std', 'dmi_mean', 'dmi_std']
    corr = df[corr_cols].corr(method='spearman')
    sns.heatmap(corr, annot=True, cmap='coolwarm', fmt=".2f", vmin=-1, vmax=1)
    plt.title("Global Spearman Correlation Heatmap")
    plt.tight_layout()
    plt.savefig(os.path.join(figures_dir, "6_global_correlation_heatmap.png"), dpi=300)
    plt.close()

    # District correlation heatmap (Rainfall vs Yield per district)
    dist_corr = df_clean.groupby('district')[['rainfall_mm', 'yield_kg_per_ha']].corr(method='spearman').iloc[0::2,-1].reset_index()
    dist_corr.columns = ['district', 'level_1', 'spearman_corr']
    dist_corr = dist_corr.sort_values(by='spearman_corr', ascending=False)
    
    plt.figure(figsize=(12, 6))
    sns.barplot(x='district', y='spearman_corr', data=dist_corr, palette='coolwarm')
    plt.xticks(rotation=90)
    plt.title("Spearman Correlation (Rainfall vs Yield) by District")
    plt.ylabel("Spearman Rho")
    plt.tight_layout()
    plt.savefig(os.path.join(figures_dir, "7_district_rainfall_yield_corr.png"), dpi=300)
    plt.close()

    # Maha vs Yala comparison scatter
    plt.figure(figsize=(8, 6))
    sns.scatterplot(x='rainfall_mm', y='yield_kg_per_ha', hue='season', data=df_clean, alpha=0.6)
    plt.title("Yield vs Rainfall: Maha vs Yala")
    plt.tight_layout()
    plt.savefig(os.path.join(figures_dir, "8_maha_yala_scatter.png"), dpi=300)
    plt.close()

    print("Visualizations generated and saved.")

def main():
    df = pd.read_csv(data_path)
    verify_dataset(df)
    descriptive_statistics(df)
    outlier_analysis(df)
    correlation_analysis(df)
    temporal_trends(df)
    generate_visualizations(df)
    print("EDA completed successfully.")

if __name__ == "__main__":
    main()
