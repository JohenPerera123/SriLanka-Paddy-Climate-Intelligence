import pandas as pd
import numpy as np

def run_audit():
    df_master = pd.read_csv("c:/SriLanka-Paddy-Climate-Intelligence/data/processed/paddy_climate_master.csv")
    df_oni = pd.read_csv("c:/SriLanka-Paddy-Climate-Intelligence/data/processed/oni_clean.csv")
    df_dmi = pd.read_csv("c:/SriLanka-Paddy-Climate-Intelligence/data/processed/dmi_clean.csv")
    
    print(f"Shape: {df_master.shape[0]} rows, {df_master.shape[1]} columns")
    
    districts = df_master['district'].unique()
    print(f"Districts ({len(districts)}): {districts}")
    
    years = df_master['year'].unique()
    print(f"Years: {min(years)} - {max(years)}, count: {len(years)}")
    
    seasons = df_master['season'].unique()
    print(f"Seasons: {seasons}")
    
    # Check duplicates
    dupes = df_master.duplicated(subset=['district', 'year', 'season']).sum()
    print(f"Duplicates (district+year+season): {dupes}")
    
    # Check missing target
    missing = df_master[df_master['yield_kg_per_ha'].isna()]
    print(f"Missing yield values count: {len(missing)}")
    
    print("Locations of missing yield:")
    for _, row in missing.iterrows():
        print(f"  - {row['district']}, {row['year']}, {row['season']}")
        
    # Check placeholders
    climate_cols = [c for c in df_master.columns if 'oni' in c or 'dmi' in c]
    has_placeholder = False
    for c in climate_cols:
        if (df_master[c] == -9999.0).any() or (df_master[c] == -99.9).any():
            has_placeholder = True
    print(f"Placeholders (-9999 or -99.9) in climate cols: {has_placeholder}")
    
    # Verify Maha 1981 aggregation
    maha_1981_master = df_master[(df_master['year'] == 1981) & (df_master['season'] == 'Maha')].iloc[0]
    maha_1981_oni_raw = df_oni[((df_oni['year'] == 1981) & (df_oni['month'] >= 9)) | ((df_oni['year'] == 1982) & (df_oni['month'] <= 3))]
    maha_1981_oni_mean = float(maha_1981_oni_raw['oni'].mean())
    print(f"Maha 1981 ONI mean verification:")
    print(f"  Master dataset: {maha_1981_master['oni_mean']}")
    print(f"  Manual calc: {maha_1981_oni_mean}")
    print(f"  Match: {abs(maha_1981_master['oni_mean'] - maha_1981_oni_mean) < 1e-5}")
    
    # Verify Yala 1981 aggregation
    yala_1981_master = df_master[(df_master['year'] == 1981) & (df_master['season'] == 'Yala')].iloc[0]
    yala_1981_oni_raw = df_oni[(df_oni['year'] == 1981) & (df_oni['month'] >= 5) & (df_oni['month'] <= 8)]
    yala_1981_oni_mean = float(yala_1981_oni_raw['oni'].mean())
    print(f"Yala 1981 ONI mean verification:")
    print(f"  Master dataset: {yala_1981_master['oni_mean']}")
    print(f"  Manual calc: {yala_1981_oni_mean}")
    print(f"  Match: {abs(yala_1981_master['oni_mean'] - yala_1981_oni_mean) < 1e-5}")
    
    # Verify out of bounds data
    out_of_bounds = df_master[(df_master['year'] < 1981) | (df_master['year'] > 2024)]
    print(f"Rows outside 1981-2024: {len(out_of_bounds)}")
    
if __name__ == "__main__":
    run_audit()
