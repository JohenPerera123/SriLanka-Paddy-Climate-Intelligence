import pytest
from fastapi.testclient import TestClient
from backend.main import app
from backend.services.ai_service import AIService
from unittest.mock import patch, MagicMock
import os

client = TestClient(app)

@pytest.fixture
def mock_gemini():
    with patch("backend.services.ai_service.genai.Client") as mock_client:
        yield mock_client

def test_chat_success(mock_gemini):
    # Mocking Gemini interactions
    mock_interaction = MagicMock()
    mock_interaction.output_text = '{"reply": "Hello, how can I help?", "structured_data": null, "map_directive": null}'
    mock_interaction.steps = []
    mock_gemini.return_value.interactions.create.return_value = mock_interaction

    # Force a valid key
    with patch.dict(os.environ, {"GEMINI_API_KEY": "fake_key"}):
        response = client.post("/api/chat", json={
            "messages": [{"role": "user", "content": "Hi"}]
        })
        
    assert response.status_code == 200
    data = response.json()
    assert data["reply"] == "Hello, how can I help?"
    assert data["structured_data"] is None
    assert data["map_directive"] is None

def test_chat_missing_api_key():
    # Force an invalid/missing key
    with patch.dict(os.environ, {"GEMINI_API_KEY": ""}):
        # Reset the cached model
        AIService._client = None
        response = client.post("/api/chat", json={
            "messages": [{"role": "user", "content": "Hi"}]
        })
        
    assert response.status_code == 200
    data = response.json()
    assert "Gemini is currently unavailable" in data["reply"]

def test_chat_gemini_failure(mock_gemini):
    # Mock a generic API failure
    mock_gemini.return_value.interactions.create.side_effect = Exception("API rate limit exceeded")

    with patch.dict(os.environ, {"GEMINI_API_KEY": "fake_key"}):
        AIService._client = None
        response = client.post("/api/chat", json={
            "messages": [{"role": "user", "content": "Hi"}]
        })
        
    assert response.status_code == 200
    data = response.json()
    assert "Gemini is currently unavailable" in data["reply"]

def test_chat_malformed_json_response(mock_gemini):
    # Mock a malformed JSON response
    mock_interaction = MagicMock()
    mock_interaction.output_text = '{"reply": "Missing quote}'
    mock_interaction.steps = []
    mock_gemini.return_value.interactions.create.return_value = mock_interaction

    with patch.dict(os.environ, {"GEMINI_API_KEY": "fake_key"}):
        AIService._client = None
        response = client.post("/api/chat", json={
            "messages": [{"role": "user", "content": "Hi"}]
        })
        
    assert response.status_code == 200
    data = response.json()
    assert "Missing quote" in data["reply"]

def test_chat_empty_messages():
    response = client.post("/api/chat", json={"messages": []})
    assert response.status_code == 400
    assert "Messages cannot be empty" in response.json()["detail"]

def test_chat_pydantic_validation():
    # Send invalid payload (missing messages field)
    response = client.post("/api/chat", json={})
    assert response.status_code == 422 # Pydantic validation error
