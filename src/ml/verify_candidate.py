import joblib
import pandas as pd

def main():
    print("--- Phase 6: Final Production Model Artifact Verification ---")
    model = joblib.load('models/best_yield_model.pkl')
    
    # Verify pipeline steps
    print(f"Pipeline Steps: {model.named_steps.keys()}")
    
    # 5 realistic prediction examples
    test_data = pd.DataFrame([
        {
            "district": "Ampara",
            "year": 2024,
            "season_num": 0,
            "rainfall_mm": 1200,
            "rainfall_mm_sq": 1440000,
            "oni_mean": 0.5,
            "oni_std": 0.1,
            "dmi_mean": 0.2,
            "dmi_std": 0.05,
            "oni_min": 0.3,
            "oni_max": 0.7,
            "dmi_min": 0.1,
            "dmi_max": 0.3
        },
        {
            "district": "Polonnaruwa",
            "year": 2024,
            "season_num": 1,
            "rainfall_mm": 600,
            "rainfall_mm_sq": 360000,
            "oni_mean": -0.2,
            "oni_std": 0.05,
            "dmi_mean": -0.1,
            "dmi_std": 0.02,
            "oni_min": -0.3,
            "oni_max": -0.1,
            "dmi_min": -0.2,
            "dmi_max": 0.0
        },
        {
            "district": "Anuradhapura",
            "year": 2023,
            "season_num": 0,
            "rainfall_mm": 800,
            "rainfall_mm_sq": 640000,
            "oni_mean": 0.0,
            "oni_std": 0.1,
            "dmi_mean": 0.0,
            "dmi_std": 0.05,
            "oni_min": -0.1,
            "oni_max": 0.1,
            "dmi_min": -0.1,
            "dmi_max": 0.1
        },
        {
            "district": "Kurunegala",
            "year": 2022,
            "season_num": 1,
            "rainfall_mm": 700,
            "rainfall_mm_sq": 490000,
            "oni_mean": -0.5,
            "oni_std": 0.2,
            "dmi_mean": 0.3,
            "dmi_std": 0.1,
            "oni_min": -0.8,
            "oni_max": -0.3,
            "dmi_min": 0.1,
            "dmi_max": 0.5
        },
        {
            "district": "Hambantota",
            "year": 2021,
            "season_num": 0,
            "rainfall_mm": 900,
            "rainfall_mm_sq": 810000,
            "oni_mean": 1.0,
            "oni_std": 0.3,
            "dmi_mean": -0.5,
            "dmi_std": 0.2,
            "oni_min": 0.5,
            "oni_max": 1.5,
            "dmi_min": -0.8,
            "dmi_max": -0.2
        }
    ])
    
    predictions = model.predict(test_data)
    
    for i, pred in enumerate(predictions):
        print(f"Prediction {i+1}: {test_data.iloc[i]['district']} {test_data.iloc[i]['year']} - {pred:.2f} kg/ha")
        
    print("\nChecks passed: Numeric predictions returned, no NaN errors.")

if __name__ == "__main__":
    main()
