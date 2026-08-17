from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import joblib
import pandas as pd
import os
import uvicorn
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

from backend.schemas.api_models import (
    PredictionRequest, PredictionResponse, DistrictResponse, 
    SummaryResponse, BIResponse, ClimateResponse, HistoryResponse, ChatRequest, ChatResponse,
    ModelInsightsResponse, ModelComparisonResultResponse
)
from backend.services.data_service import DataService
from backend.services.ai_service import AIService, get_model_insights

app = FastAPI(title="PaddyClimate AI API", description="Sri Lankan Paddy Yield Prediction & Climate Intelligence Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = None
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "models", "best_yield_model.pkl")

# Initialize data service
data_service = DataService()

@app.on_event("startup")
def load_resources():
    global model
    try:
        if os.path.exists(MODEL_PATH):
            model = joblib.load(MODEL_PATH)
            print("Model loaded successfully.")
        else:
            print(f"Warning: Model not found at {MODEL_PATH}")
    except Exception as e:
        print(f"Error loading model: {e}")
        
    # Data is already loaded via DataService singleton instantiation

@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "API is running."}

@app.get("/api/districts", response_model=DistrictResponse)
def get_districts():
    districts = data_service.get_districts()
    return DistrictResponse(districts=districts)

@app.get("/api/summary", response_model=SummaryResponse)
def get_summary():
    summary_data = data_service.get_summary()
    return SummaryResponse(**summary_data)

@app.post("/api/predict", response_model=PredictionResponse)
def predict_yield(request: PredictionRequest):
    global model

    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model is not loaded."
        )

    try:
        df = data_service.get_dataframe().copy()

        matched = df[
            (df["district"].str.lower() == request.district.lower()) &
            (df["year"] == request.year) &
            (df["season"].str.lower() == request.season.lower())
        ]

        if not matched.empty:
            climate_row = matched.iloc[0]

            oni_std = float(climate_row["oni_std"])
            dmi_std = float(climate_row["dmi_std"])
            oni_min = float(climate_row["oni_min"])
            oni_max = float(climate_row["oni_max"])
            dmi_min = float(climate_row["dmi_min"])
            dmi_max = float(climate_row["dmi_max"])

        else:
            # For future years or missing historical records, we must impute the hidden
            # climate dispersion metrics (std, min, max) that the model expects.
            # We derive them based on historical averages for the requested season.
            season_data = df[df["season"].str.lower() == request.season.lower()]
            if season_data.empty:
                season_data = df

            # Standard deviations are imputed as the historical mean for that season
            oni_std = float(season_data["oni_std"].mean())
            dmi_std = float(season_data["dmi_std"].mean())

            # Min/Max are imputed by calculating the average distance from the mean,
            # then applying that distance to the user-provided mean. This ensures 
            # we don't pass physically impossible combinations (e.g. min > mean)
            avg_oni_min_diff = float((season_data["oni_mean"] - season_data["oni_min"]).mean())
            avg_oni_max_diff = float((season_data["oni_max"] - season_data["oni_mean"]).mean())
            
            oni_min = request.oni_mean - avg_oni_min_diff
            oni_max = request.oni_mean + avg_oni_max_diff
            
            avg_dmi_min_diff = float((season_data["dmi_mean"] - season_data["dmi_min"]).mean())
            avg_dmi_max_diff = float((season_data["dmi_max"] - season_data["dmi_mean"]).mean())
            
            dmi_min = request.dmi_mean - avg_dmi_min_diff
            dmi_max = request.dmi_mean + avg_dmi_max_diff

        season_num = 0 if request.season.lower() == "maha" else 1

        input_data = pd.DataFrame([{
            "district": request.district,
            "year": request.year,
            "season_num": season_num,
            "rainfall_mm": request.rainfall_mm,
            "rainfall_mm_sq": request.rainfall_mm ** 2,
            "oni_mean": request.oni_mean,
            "oni_std": oni_std,
            "dmi_mean": request.dmi_mean,
            "dmi_std": dmi_std,
            "oni_min": oni_min,
            "oni_max": oni_max,
            "dmi_min": dmi_min,
            "dmi_max": dmi_max
        }])

        feature_order = [
            "district",
            "year",
            "season_num",
            "rainfall_mm",
            "rainfall_mm_sq",
            "oni_mean",
            "oni_std",
            "dmi_mean",
            "dmi_std",
            "oni_min",
            "oni_max",
            "dmi_min",
            "dmi_max"
        ]

        input_data = input_data[feature_order]

        prediction = model.predict(input_data)[0]

        return PredictionResponse(
            predicted_yield=float(prediction),
            district=request.district,
            year=request.year,
            season=request.season,
            model_name="XGBoost"
        )

    except HTTPException:
        raise

    except Exception as e:
        print("Prediction error:", str(e))
        raise HTTPException(
            status_code=400,
            detail=f"Prediction failed: {str(e)}"
        )
        
@app.get("/api/climate", response_model=ClimateResponse)
def get_climate():
    climate_data = data_service.get_climate_data()
    return ClimateResponse(**climate_data)

@app.get("/api/bi", response_model=BIResponse)
def get_bi():
    bi_data = data_service.get_bi_data()
    return BIResponse(**bi_data)

@app.get("/api/history", response_model=HistoryResponse)
def get_history(
    district: Optional[str] = Query(None, description="Filter by district"),
    season: Optional[str] = Query(None, description="Filter by season"),
    start_year: Optional[int] = Query(None, description="Start year filter"),
    end_year: Optional[int] = Query(None, description="End year filter")
):
    if district:
        valid_districts = [d.lower() for d in data_service.get_districts()]
        if district.lower() not in valid_districts:
            raise HTTPException(status_code=400, detail=f"Invalid district: {district}")
            
    if season and season.lower() not in ['maha', 'yala']:
        raise HTTPException(status_code=400, detail=f"Invalid season: {season}")
        
    if start_year and end_year and start_year > end_year:
        raise HTTPException(status_code=400, detail="start_year cannot be greater than end_year")

    history_records = data_service.get_history(district, season, start_year, end_year)
    return HistoryResponse(records=history_records, total=len(history_records))

@app.post("/api/chat", response_model=ChatResponse)
def chat_with_ai(request: ChatRequest):
    """Interact with the Gemini AI Assistant."""
    messages = [{"role": msg.role, "content": msg.content} for msg in request.messages]
    
    if not messages:
        raise HTTPException(status_code=400, detail="Messages cannot be empty.")
        
    # Limit max messages for cost control
    if len(messages) > 10:
        messages = messages[-10:]
        
    response = AIService.chat(messages)
    return response

@app.get("/api/model-insights", response_model=ModelInsightsResponse)
def model_insights():
    insights_data = get_model_insights()
    return ModelInsightsResponse(**insights_data)

@app.get("/api/model-comparison", response_model=ModelComparisonResultResponse)
def get_model_comparison():
    csv_path = os.path.join(BASE_DIR, "docs", "model_comparison_results.csv")
    if not os.path.exists(csv_path):
        raise HTTPException(status_code=404, detail="Model comparison results not found.")
    
    df = pd.read_csv(csv_path)
    models_data = []
    for _, row in df.iterrows():
        models_data.append({
            "model": row["Model"],
            "cv_mean_rmse": float(row["CV_Mean_RMSE"]),
            "cv_std_rmse": float(row["CV_Std_RMSE"]),
            "r2": float(row["Test_R2"]),
            "rmse": float(row["Test_RMSE"]),
            "mae": float(row["Test_MAE"]),
            "mape": float(row["Test_MAPE"])
        })
        
    return ModelComparisonResultResponse(
        models=models_data, 
        production_model="XGBoost",
        best_cv_model="Extra Trees",
        best_test_model="CatBoost",
        production_decision="Retain XGBoost",
        statistical_justification="The Wilcoxon signed-rank test found insufficient evidence of a statistically significant difference between Extra Trees and XGBoost prediction errors (p = 0.3716, α = 0.05)."
    )

@app.get("/api/ai")
def ai_assistant(query: str = ""):
    return {"response": "AI Assistant foundation. I will answer questions about paddy yield and climate in a future phase."}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
