from fastapi.testclient import TestClient
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "message": "API is running."}

def test_prediction_structure():
    payload = {
        "district": "Colombo",
        "year": 2024,
        "season": "Maha",
        "rainfall_mm": 500.0,
        "oni_mean": 0.5,
        "dmi_mean": 0.2
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code in [200, 503]
    if response.status_code == 200:
        data = response.json()
        assert "predicted_yield" in data
        assert data["district"] == "Colombo"

def test_get_districts():
    response = client.get("/api/districts")
    assert response.status_code == 200
    data = response.json()
    assert "districts" in data
    assert isinstance(data["districts"], list)
    assert len(data["districts"]) == 25

def test_get_summary():
    response = client.get("/api/summary")
    assert response.status_code == 200
    data = response.json()
    assert "districts_covered" in data
    assert data["districts_covered"] == 25
    assert "historical_years" in data
    assert data["historical_years"] == 44

def test_get_bi():
    response = client.get("/api/bi")
    assert response.status_code == 200
    data = response.json()
    assert "district_summary" in data
    assert "season_comparison" in data
    assert "yearly_trends" in data
    assert len(data["district_summary"]) == 25

def test_get_climate():
    response = client.get("/api/climate")
    assert response.status_code == 200
    data = response.json()
    assert "yearly_stats" in data
    assert "maha_rainfall_avg" in data
    assert "yala_rainfall_avg" in data

def test_get_history_no_filters():
    response = client.get("/api/history")
    assert response.status_code == 200
    data = response.json()
    assert "records" in data
    assert "total" in data
    assert data["total"] == 2200

def test_get_history_with_filters():
    response = client.get("/api/history?district=Ampara&season=Maha&start_year=2000&end_year=2010")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] > 0
    assert data["records"][0]["district"] == "Ampara"
    assert data["records"][0]["season"] == "Maha"

def test_get_history_invalid_district():
    response = client.get("/api/history?district=InvalidCity")
    assert response.status_code == 400
    assert "Invalid district" in response.json()["detail"]

def test_get_history_invalid_season():
    response = client.get("/api/history?season=Spring")
    assert response.status_code == 400
    assert "Invalid season" in response.json()["detail"]

def test_get_history_invalid_year_range():
    response = client.get("/api/history?start_year=2010&end_year=2000")
    assert response.status_code == 400
    assert "start_year cannot be greater than end_year" in response.json()["detail"]

def test_model_insights():
    response = client.get("/api/model-insights")
    assert response.status_code == 200
    data = response.json()
    assert "model" in data
    assert "test_r2" in data
    assert "test_rmse" in data
    assert "validation_strategy" in data
    assert "top_features_shap" in data
    assert "note" in data
    assert isinstance(data["top_features_shap"], list)
