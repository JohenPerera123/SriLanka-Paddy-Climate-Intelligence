import pandas as pd
import numpy as np
import os
import json
import sys

base_dir = "c:/SriLanka-Paddy-Climate-Intelligence/"
raw_dir = os.path.join(base_dir, "data/raw")
processed_dir = os.path.join(base_dir, "data/processed")
os.makedirs(processed_dir, exist_ok=True)

district_map = {
    'Mullativu': 'Mullattivu',
    'Monaragala': 'Moneragala',
    'Killinochchi': 'Kilinochchi'
}

ignore_districts = ['Mahaweli \'h\'', 'Mahaweli  \'h\'', 'Udawalawe', 'Sri Lanka']

def load_and_melt_yield(file_path, season_name):
    df_raw = pd.read_excel(file_path, header=None)
    
    # Years are in row 2 (0-indexed), starting from col 2
    years = df_raw.iloc[2, 2:].values
    years_filled = pd.Series(years).ffill().values
    
    # Regimes in row 3, starting from col 2
    regimes = df_raw.iloc[3, 2:].values
    
    # Districts in col 1, from row 4 onwards
    districts = df_raw.iloc[4:, 1].values
    data = df_raw.iloc[4:, 2:].values
    
    records = []
    for i, district in enumerate(districts):
        if pd.isna(district):
            continue
        dist_str = str(district).strip()
        if not dist_str or dist_str == '-': 
            continue
            
        # Ignore non-district regions
        if dist_str.lower() in [x.lower() for x in ignore_districts]:
            continue
            
        dist_str = dist_str.title()
        # Apply standard mappings
        if dist_str in district_map:
            dist_str = district_map[dist_str]
            
        for j in range(len(years_filled)):
            year_val = years_filled[j]
            regime_val = regimes[j]
            yield_val = data[i, j]
            
            if pd.isna(year_val) or pd.isna(regime_val):
                continue
                
            reg_clean = str(regime_val).strip().capitalize()
            records.append({
                'district': dist_str,
                'year_label': str(year_val).strip(),
                'season': season_name,
                'water_regime': reg_clean,
                'yield_kg_per_ha': yield_val
            })
            
    df = pd.DataFrame(records)
    
    if season_name == 'Maha':
        df['year'] = df['year_label'].apply(lambda x: int(x.split('/')[0]) if '/' in x else (int(x) if str(x).isdigit() else np.nan))
    else:
        df['year'] = pd.to_numeric(df['year_label'], errors='coerce')
        
    df = df.dropna(subset=['year'])
    df['year'] = df['year'].astype('Int64')
    df['yield_kg_per_ha'] = pd.to_numeric(df['yield_kg_per_ha'].replace('-', np.nan), errors='coerce')
    
    return df[['district', 'year', 'season', 'water_regime', 'yield_kg_per_ha']]

def clean_chirps(file_path):
    df = pd.read_csv(file_path)
    df.columns = [c.strip().lower() for c in df.columns]
    df['season'] = df['season'].str.strip().str.capitalize()
    df['district'] = df['district'].str.strip().str.title()
    # Apply standard mappings for rain just in case
    df['district'] = df['district'].replace(district_map)
    return df

def clean_climate(file_path, name):
    df = pd.read_csv(file_path)
    idx_col = df.columns[1]
    df = df.rename(columns={df.columns[0]: 'date', idx_col: name})
    df['date'] = pd.to_datetime(df['date'])
    df['year'] = df['date'].dt.year
    df['month'] = df['date'].dt.month
    
    df[name] = df[name].replace([-9999.0, -99.9], np.nan)
    return df[['date', 'year', 'month', name]]

def aggregate_climate(df, name):
    records = []
    years = sorted(df['year'].unique())
    
    for y in years:
        # Maha aggregation (Sep-Dec of y, Jan-Mar of y+1)
        maha_window = df[((df['year'] == y) & (df['month'] >= 9)) | ((df['year'] == y+1) & (df['month'] <= 3))]
        if len(maha_window) == 7:
            records.append({
                'year': y,
                'season': 'Maha',
                f'{name}_mean': float(maha_window[name].mean()),
                f'{name}_std': float(maha_window[name].std()),
                f'{name}_min': float(maha_window[name].min()),
                f'{name}_max': float(maha_window[name].max())
            })
            
        # Yala aggregation (May-Aug of y)
        yala_window = df[(df['year'] == y) & (df['month'] >= 5) & (df['month'] <= 8)]
        if len(yala_window) == 4:
            records.append({
                'year': y,
                'season': 'Yala',
                f'{name}_mean': float(yala_window[name].mean()),
                f'{name}_std': float(yala_window[name].std()),
                f'{name}_min': float(yala_window[name].min()),
                f'{name}_max': float(yala_window[name].max())
            })
            
    return pd.DataFrame(records)

def main():
    report = {}
    
    # 1. Yield
    maha_yield = load_and_melt_yield(os.path.join(raw_dir, "Average_Yeild-Maha_Season-1979-2025.xlsx"), "Maha")
    yala_yield = load_and_melt_yield(os.path.join(raw_dir, "Average_Yeild-Yala_Season-1979-2025.xlsx"), "Yala")
    
    maha_yield.to_csv(os.path.join(processed_dir, "paddy_yield_maha_clean.csv"), index=False)
    yala_yield.to_csv(os.path.join(processed_dir, "paddy_yield_yala_clean.csv"), index=False)
    
    report["yield_maha"] = {"rows": len(maha_yield), "cols": len(maha_yield.columns), "years": [int(maha_yield['year'].min()), int(maha_yield['year'].max())]}
    report["yield_yala"] = {"rows": len(yala_yield), "cols": len(yala_yield.columns), "years": [int(yala_yield['year'].min()), int(yala_yield['year'].max())]}
    
    # 2. Rainfall
    maha_rain = clean_chirps(os.path.join(raw_dir, "Sri_Lanka_District_Maha_CHIRPS_1981_2024.csv"))
    yala_rain = clean_chirps(os.path.join(raw_dir, "Sri_Lanka_District_Yala_CHIRPS_1981_2024.csv"))
    
    maha_rain.to_csv(os.path.join(processed_dir, "rainfall_maha_clean.csv"), index=False)
    yala_rain.to_csv(os.path.join(processed_dir, "rainfall_yala_clean.csv"), index=False)
    
    report["rain_maha"] = {"rows": len(maha_rain), "cols": len(maha_rain.columns), "years": [int(maha_rain['year'].min()), int(maha_rain['year'].max())]}
    report["rain_yala"] = {"rows": len(yala_rain), "cols": len(yala_rain.columns), "years": [int(yala_rain['year'].min()), int(yala_rain['year'].max())]}
    
    # 3. Climate
    oni = clean_climate(os.path.join(raw_dir, "oni.csv"), "oni")
    dmi = clean_climate(os.path.join(raw_dir, "iod_dmi.csv"), "dmi")
    
    oni.to_csv(os.path.join(processed_dir, "oni_clean.csv"), index=False)
    dmi.to_csv(os.path.join(processed_dir, "dmi_clean.csv"), index=False)
    
    oni_agg = aggregate_climate(oni, "oni")
    dmi_agg = aggregate_climate(dmi, "dmi")
    
    climate_features = pd.merge(oni_agg, dmi_agg, on=['year', 'season'], how='outer')
    climate_features.to_csv(os.path.join(processed_dir, "seasonal_climate_features.csv"), index=False)
    
    report["oni"] = {"rows": len(oni), "missing": int(oni['oni'].isna().sum())}
    report["dmi"] = {"rows": len(dmi), "missing": int(dmi['dmi'].isna().sum())}
    report["climate_features"] = {"rows": len(climate_features), "cols": len(climate_features.columns)}
    
    # 4. Districts Validation
    yield_districts = set(maha_yield['district'].unique()).union(set(yala_yield['district'].unique()))
    rain_districts = set(maha_rain['district'].unique()).union(set(yala_rain['district'].unique()))
    
    yield_only = list(yield_districts - rain_districts)
    rain_only = list(rain_districts - yield_districts)
    
    report["districts"] = {
        "yield_count": len(yield_districts),
        "rain_count": len(rain_districts),
        "yield_only": yield_only,
        "rain_only": rain_only
    }
    
    if yield_only or rain_only:
        print("WARNING: District mismatches found!")
        print("In Yield but not Rain:", yield_only)
        print("In Rain but not Yield:", rain_only)
        sys.exit(1)
        
    # 5. Integrated Dataset (1981-2024)
    yield_all = pd.concat([maha_yield, yala_yield])
    yield_total = yield_all[yield_all['water_regime'] == 'Total'].copy()
    yield_total = yield_total.drop(columns=['water_regime'])
    
    rain_all = pd.concat([maha_rain, yala_rain])
    
    integrated = pd.merge(yield_total, rain_all, on=['district', 'year', 'season'], how='inner')
    integrated = pd.merge(integrated, climate_features, on=['year', 'season'], how='inner')
    
    integrated = integrated[(integrated['year'] >= 1981) & (integrated['year'] <= 2024)]
    
    integrated.to_csv(os.path.join(processed_dir, "paddy_climate_master.csv"), index=False)
    
    report["integrated"] = {
        "rows": len(integrated),
        "cols": len(integrated.columns),
        "years": [int(integrated['year'].min()), int(integrated['year'].max())],
        "districts_count": len(integrated['district'].unique()),
        "missing_yield": int(integrated['yield_kg_per_ha'].isna().sum()),
        "duplicates": int(integrated.duplicated(subset=['district', 'year', 'season']).sum())
    }
    
    with open(os.path.join(processed_dir, "validation_report.json"), "w") as f:
        json.dump(report, f, indent=2)
        
    print("SUCCESS")

if __name__ == "__main__":
    main()
