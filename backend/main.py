from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import os
import uvicorn

app = FastAPI(title="PaddyClimate AI API", description="Sri Lankan Paddy Yield Prediction & Climate Intelligence Platform API")

# Configure CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for model
model = None

# Base directory relative to this file
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "models", "best_yield_model.pkl")

# Schemas
class PredictionRequest(BaseModel):
    district: str
    year: int
    season: str
    rainfall_mm: float
    oni_mean: float
    dmi_mean: float
    # Optional defaults for prediction if the user doesn't provide them
    oni_std: float = 0.2
    oni_min: float = -0.5
    oni_max: float = 0.5
    dmi_std: float = 0.2
    dmi_min: float = -0.5
    dmi_max: float = 0.5

class PredictionResponse(BaseModel):
    predicted_yield: float
    district: str
    year: int
    season: str
    model_name: str

@app.on_event("startup")
def load_model():
    global model
    try:
        if os.path.exists(MODEL_PATH):
            model = joblib.load(MODEL_PATH)
            print("Model loaded successfully.")
        else:
            print(f"Warning: Model not found at {MODEL_PATH}")
    except Exception as e:
        print(f"Error loading model: {e}")

@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "API is running."}

@app.get("/api/districts")
def get_districts():
    # Return a stub list of districts
    districts = ["Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo", "Galle", "Gampaha", "Hambantota", "Jaffna", "Kalutara", "Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar", "Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya", "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya"]
    return {"districts": districts}

@app.get("/api/summary")
def get_summary():
    # Return KPI stubs
    return {
        "districts_covered": 25,
        "historical_years": 44,
        "average_yield": 3541.6,
        "average_rainfall": 813.8
    }

@app.post("/api/predict", response_model=PredictionResponse)
def predict_yield(request: PredictionRequest):
    global model
    if model is None:
        raise HTTPException(status_code=503, detail="Model is not loaded.")
    
    # Map season to numeric if that's what the pipeline expects
    season_num = 0 if request.season.lower() == 'maha' else 1
    
    # Feature Engineering logic mimicking training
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

@app.get("/api/climate")
def get_climate():
    return {"status": "placeholder", "message": "Climate API foundation."}

@app.get("/api/bi")
def get_bi():
    return {"status": "placeholder", "message": "Business Intelligence API foundation."}

@app.get("/api/history")
def get_history():
    return {"status": "placeholder", "message": "Historical Data API foundation."}

@app.get("/api/ai")
def ai_assistant(query: str = ""):
    return {"response": "AI Assistant foundation. I will answer questions about paddy yield and climate in a future phase."}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
