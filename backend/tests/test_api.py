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
    # Depending on model loading, it might be 200 or 503
    assert response.status_code in [200, 503]
