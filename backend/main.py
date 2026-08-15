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
    SummaryResponse, BIResponse, ClimateResponse, HistoryResponse, ChatRequest, ChatResponse
)
from backend.services.data_service import DataService
from backend.services.ai_service import AIService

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
        raise HTTPException(status_code=503, detail="Model is not loaded.")
    
    season_num = 0 if request.season.lower() == 'maha' else 1
    rainfall_mm_sq = request.rainfall_mm ** 2
    
    input_data = pd.DataFrame([{
        'district': request.district,
        'year': request.year,
        'season_num': season_num,
        'rainfall_mm': request.rainfall_mm,
        'rainfall_mm_sq': rainfall_mm_sq,
        'oni_mean': request.oni_mean,
        'oni_std': request.oni_std,
        'dmi_mean': request.dmi_mean,
        'dmi_std': request.dmi_std,
        'oni_min': request.oni_min,
        'oni_max': request.oni_max,
        'dmi_min': request.dmi_min,
        'dmi_max': request.dmi_max
    }])
    
    try:
        prediction = model.predict(input_data)[0]
        return PredictionResponse(
            predicted_yield=float(prediction),
            district=request.district,
            year=request.year,
            season=request.season,
            model_name="XGBoost"
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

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

@app.get("/api/ai")
def ai_assistant(query: str = ""):
    return {"response": "AI Assistant foundation. I will answer questions about paddy yield and climate in a future phase."}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
