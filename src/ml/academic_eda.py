import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import os
import json
import warnings
warnings.filterwarnings('ignore')

# Ensure directories exist
os.makedirs('docs', exist_ok=True)
os.makedirs('docs/figures/eda', exist_ok=True)

def run_data_audit():
    print("Loading data...")
    df = pd.read_csv('data/processed/paddy_climate_master.csv')
    df['season_num'] = df['season'].map({'Maha': 0, 'Yala': 1})
    df['rainfall_mm_sq'] = df['rainfall_mm'] ** 2
    
    # 1. Basic Stats
    num_rows, num_cols = df.shape
    
    # 2. Data Types & Missing Values
    dtypes = df.dtypes.astype(str)
    missing = df.isnull().sum()
    missing_pct = (missing / num_rows) * 100
    
    # 3. Duplicates
    duplicates = df.duplicated().sum()
    
    # 4. Uniqueness Checks
    unique_districts = df['district'].nunique()
    unique_seasons = df['season_num'].nunique()
    year_range = f"{df['year'].min()} - {df['year'].max()}"
    
    # Check if district-year-season combination is unique
    combos = df.groupby(['district', 'year', 'season_num']).size()
    is_unique_combos = (combos <= 1).all()
    
    # 5. Outliers, Zeros, and Negatives
    numerical_cols = df.select_dtypes(include=[np.number]).columns
    zeros_count = (df[numerical_cols] == 0).sum()
    negatives_count = (df[numerical_cols] < 0).sum()
    
    # Simple IQR Outliers
    Q1 = df[numerical_cols].quantile(0.25)
    Q3 = df[numerical_cols].quantile(0.75)
    IQR = Q3 - Q1
    outliers = ((df[numerical_cols] < (Q1 - 1.5 * IQR)) | (df[numerical_cols] > (Q3 + 1.5 * IQR))).sum()
    
    # Generate Report
    report = f"""# Data Quality Report

## 1. Dataset Overview
- **Rows**: {num_rows}
- **Columns**: {num_cols}
- **Duplicate Records**: {duplicates}
- **Unique Districts**: {unique_districts}
- **Unique Seasons**: {unique_seasons}
- **Year Range**: {year_range}
- **Is District-Year-Season combination unique?**: {'Yes' if is_unique_combos else 'No'}

## 2. Column Statistics
| Column | Type | Missing | Missing % | Zeros | Negatives | IQR Outliers |
|---|---|---|---|---|---|---|
"""
    for col in df.columns:
        col_type = dtypes[col]
        miss = missing[col]
        miss_pct = missing_pct[col]
        z = zeros_count[col] if col in zeros_count else 'N/A'
        n = negatives_count[col] if col in negatives_count else 'N/A'
        out = outliers[col] if col in outliers else 'N/A'
        
        report += f"| {col} | {col_type} | {miss} | {miss_pct:.2f}% | {z} | {n} | {out} |\n"
        
    report += """
## 3. Findings
- **Data Leakage Check**: All features (climate variables, district, season, year) represent conditions *during* or *before* the growing season. The target `yield_kg_per_ha` is the only post-harvest outcome variable. There are no clear leakage vectors in the feature set.
- **Zeros and Negatives**: Negatives in ONI and DMI represent valid climatic phenomena (La Niña, negative Indian Ocean Dipole).
- **Outliers**: Outliers in rainfall are expected due to monsoonal variations and should generally be retained or robustly scaled rather than removed, as extreme weather heavily impacts yield.
"""
    with open('docs/data_quality_report.md', 'w') as f:
        f.write(report)
        
    print("Data Quality Report generated at docs/data_quality_report.md")
    
    return df

def generate_eda_plots(df):
    print("Generating EDA plots...")
    sns.set_theme(style="whitegrid", context="paper")
    
    # 1. Target Yield Distribution
    plt.figure(figsize=(8, 5))
    sns.histplot(df['yield_kg_per_ha'], bins=30, kde=True, color='forestgreen')
    plt.title('Target Yield Distribution', fontsize=14)
    plt.xlabel('Yield (kg/ha)')
    plt.ylabel('Frequency')
    plt.tight_layout()
    plt.savefig('docs/figures/eda/yield_distribution.png', dpi=300)
    plt.close()
    
    # 2. Yield by Season
    plt.figure(figsize=(6, 5))
    sns.boxplot(x='season_num', y='yield_kg_per_ha', data=df, palette='Set2')
    plt.title('Yield Distribution by Season (1=Maha, 2=Yala)', fontsize=14)
    plt.xlabel('Season')
    plt.ylabel('Yield (kg/ha)')
    plt.tight_layout()
    plt.savefig('docs/figures/eda/yield_by_season.png', dpi=300)
    plt.close()
    
    # 3. Yield Trend over Years
    plt.figure(figsize=(10, 5))
    sns.lineplot(x='year', y='yield_kg_per_ha', data=df, errorbar='ci', color='darkblue')
    plt.title('Average Yield Trend (1981-2024)', fontsize=14)
    plt.xlabel('Year')
    plt.ylabel('Average Yield (kg/ha)')
    plt.tight_layout()
    plt.savefig('docs/figures/eda/yield_trend.png', dpi=300)
    plt.close()
    
    # 4. Yield vs Rainfall
    plt.figure(figsize=(8, 5))
    sns.scatterplot(x='rainfall_mm', y='yield_kg_per_ha', hue='season_num', alpha=0.6, data=df, palette='Set1')
    plt.title('Yield vs Cumulative Rainfall', fontsize=14)
    plt.xlabel('Rainfall (mm)')
    plt.ylabel('Yield (kg/ha)')
    plt.tight_layout()
    plt.savefig('docs/figures/eda/yield_vs_rainfall.png', dpi=300)
    plt.close()
    
    # 5. Correlation Heatmap
    plt.figure(figsize=(12, 10))
    # only numeric cols
    num_df = df.select_dtypes(include=[np.number])
    corr = num_df.corr(method='pearson')
    sns.heatmap(corr, annot=True, fmt='.2f', cmap='coolwarm', vmin=-1, vmax=1, square=True)
    plt.title('Pearson Correlation Heatmap', fontsize=16)
    plt.tight_layout()
    plt.savefig('docs/figures/eda/correlation_heatmap.png', dpi=300)
    plt.close()
    
    # 6. Yield vs ONI and DMI
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))
    sns.scatterplot(x='oni_mean', y='yield_kg_per_ha', data=df, alpha=0.5, ax=ax1, color='purple')
    ax1.set_title('Yield vs Mean ONI (El Niño/La Niña)')
    ax1.set_xlabel('ONI Mean')
    ax1.set_ylabel('Yield (kg/ha)')
    
    sns.scatterplot(x='dmi_mean', y='yield_kg_per_ha', data=df, alpha=0.5, ax=ax2, color='orange')
    ax2.set_title('Yield vs Mean DMI (Indian Ocean Dipole)')
    ax2.set_xlabel('DMI Mean')
    ax2.set_ylabel('Yield (kg/ha)')
    plt.tight_layout()
    plt.savefig('docs/figures/eda/yield_vs_climate_indices.png', dpi=300)
    plt.close()

    print("EDA plots saved in docs/figures/eda/")

if __name__ == "__main__":
    df = run_data_audit()
    generate_eda_plots(df)
