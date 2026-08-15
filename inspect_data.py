import pandas as pd
import json
import numpy as np

def analyze_df(df, name):
    print(f"=== {name} ===")
    print(f"Rows: {df.shape[0]}, Cols: {df.shape[1]}")
    print("Columns:", list(df.columns))
    print("Dtypes:\n", df.dtypes.to_string())
    print("Missing:\n", df.isnull().sum().to_string())
    print("Duplicates:", df.duplicated().sum())
    num_cols = df.select_dtypes(include=[np.number]).columns
    if len(num_cols) > 0:
        print("Min/Max for numeric:")
        for c in num_cols:
            print(f"  {c}: min={df[c].min()}, max={df[c].max()}")
    print("Head (5):\n", df.head(5).to_string())
    print("\n")

def main():
    base_dir = "c:/SriLanka-Paddy-Climate-Intelligence/data/raw/"
    
    # ONI
    try:
        oni = pd.read_csv(base_dir + "oni.csv")
        analyze_df(oni, "ONI")
    except Exception as e:
        print("ONI Error:", e)

    # DMI
    try:
        dmi = pd.read_csv(base_dir + "iod_dmi.csv")
        analyze_df(dmi, "DMI")
    except Exception as e:
        print("DMI Error:", e)

    # CHIRPS Maha
    try:
        maha_rain = pd.read_csv(base_dir + "Sri_Lanka_District_Maha_CHIRPS_1981_2024.csv")
        analyze_df(maha_rain, "CHIRPS Maha")
    except Exception as e:
        print("Maha CHIRPS Error:", e)

    # CHIRPS Yala
    try:
        yala_rain = pd.read_csv(base_dir + "Sri_Lanka_District_Yala_CHIRPS_1981_2024.csv")
        analyze_df(yala_rain, "CHIRPS Yala")
    except Exception as e:
        print("Yala CHIRPS Error:", e)

    # Yield Maha
    try:
        maha_yield = pd.read_excel(base_dir + "Average_Yeild-Maha_Season-1979-2025.xlsx")
        analyze_df(maha_yield, "Yield Maha")
    except Exception as e:
        print("Yield Maha Error:", e)

    # Yield Yala
    try:
        yala_yield = pd.read_excel(base_dir + "Average_Yeild-Yala_Season-1979-2025.xlsx")
        analyze_df(yala_yield, "Yield Yala")
    except Exception as e:
        print("Yield Yala Error:", e)

if __name__ == "__main__":
    main()
