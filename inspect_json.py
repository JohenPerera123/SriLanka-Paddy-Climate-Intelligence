import pandas as pd
import json
import numpy as np

def analyze_df(df, name):
    num_cols = df.select_dtypes(include=[np.number]).columns
    return {
        "name": name,
        "rows": df.shape[0],
        "cols": df.shape[1],
        "columns": list(df.columns),
        "dtypes": {k: str(v) for k, v in df.dtypes.items()},
        "missing": df.isnull().sum().to_dict(),
        "duplicates": int(df.duplicated().sum()),
        "min_max": {c: {"min": float(df[c].min()) if not pd.isna(df[c].min()) else None, 
                        "max": float(df[c].max()) if not pd.isna(df[c].max()) else None} for c in num_cols},
        "head": df.head(5).astype(str).to_dict(orient="records")
    }

def main():
    base_dir = "c:/SriLanka-Paddy-Climate-Intelligence/data/raw/"
    results = {}
    
    # ONI
    try:
        oni = pd.read_csv(base_dir + "oni.csv")
        results["ONI"] = analyze_df(oni, "ONI")
    except Exception as e:
        results["ONI_Error"] = str(e)

    # DMI
    try:
        dmi = pd.read_csv(base_dir + "iod_dmi.csv")
        results["DMI"] = analyze_df(dmi, "DMI")
    except Exception as e:
        results["DMI_Error"] = str(e)

    # CHIRPS Maha
    try:
        maha_rain = pd.read_csv(base_dir + "Sri_Lanka_District_Maha_CHIRPS_1981_2024.csv")
        results["CHIRPS_Maha"] = analyze_df(maha_rain, "CHIRPS Maha")
    except Exception as e:
        results["CHIRPS_Maha_Error"] = str(e)

    # CHIRPS Yala
    try:
        yala_rain = pd.read_csv(base_dir + "Sri_Lanka_District_Yala_CHIRPS_1981_2024.csv")
        results["CHIRPS_Yala"] = analyze_df(yala_rain, "CHIRPS Yala")
    except Exception as e:
        results["CHIRPS_Yala_Error"] = str(e)

    # Yield Maha
    try:
        maha_yield = pd.read_excel(base_dir + "Average_Yeild-Maha_Season-1979-2025.xlsx")
        results["Yield_Maha"] = analyze_df(maha_yield, "Yield Maha")
    except Exception as e:
        results["Yield_Maha_Error"] = str(e)

    # Yield Yala
    try:
        yala_yield = pd.read_excel(base_dir + "Average_Yeild-Yala_Season-1979-2025.xlsx")
        results["Yield_Yala"] = analyze_df(yala_yield, "Yield Yala")
    except Exception as e:
        results["Yield_Yala_Error"] = str(e)

    with open("c:/SriLanka-Paddy-Climate-Intelligence/metadata.json", "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)

if __name__ == "__main__":
    main()
