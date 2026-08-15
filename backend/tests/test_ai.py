import pytest
from fastapi.testclient import TestClient
from backend.main import app
from backend.services.ai_service import AIService
from unittest.mock import patch, MagicMock
import os

client = TestClient(app)

@pytest.fixture
def mock_gemini():
    with patch("backend.services.ai_service.genai.GenerativeModel") as mock_model:
        yield mock_model

def test_chat_success(mock_gemini):
    # Mocking Gemini chat session
    mock_session = MagicMock()
    mock_response = MagicMock()
    mock_response.text = '{"reply": "Hello, how can I help?", "structured_data": null, "map_directive": null}'
    mock_session.send_message.return_value = mock_response
    mock_gemini.return_value.start_chat.return_value = mock_session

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
        AIService._model = None
        response = client.post("/api/chat", json={
            "messages": [{"role": "user", "content": "Hi"}]
        })
        
    assert response.status_code == 200
    data = response.json()
    assert "foundational mode" in data["reply"]

def test_chat_gemini_failure(mock_gemini):
    # Mock a generic API failure
    mock_session = MagicMock()
    mock_session.send_message.side_effect = Exception("API rate limit exceeded")
    mock_gemini.return_value.start_chat.return_value = mock_session

    with patch.dict(os.environ, {"GEMINI_API_KEY": "fake_key"}):
        AIService._model = None
        response = client.post("/api/chat", json={
            "messages": [{"role": "user", "content": "Hi"}]
        })
        
    assert response.status_code == 200
    data = response.json()
    assert "temporarily unavailable" in data["reply"]

def test_chat_malformed_json_response(mock_gemini):
    # Mock a malformed JSON response
    mock_session = MagicMock()
    mock_response = MagicMock()
    mock_response.text = '{"reply": "Missing quote}'
    mock_session.send_message.return_value = mock_response
    mock_gemini.return_value.start_chat.return_value = mock_session

    with patch.dict(os.environ, {"GEMINI_API_KEY": "fake_key"}):
        AIService._model = None
        response = client.post("/api/chat", json={
            "messages": [{"role": "user", "content": "Hi"}]
        })
        
    assert response.status_code == 200
    data = response.json()
    assert "error formatting my response" in data["reply"]

def test_chat_empty_messages():
    response = client.post("/api/chat", json={"messages": []})
    assert response.status_code == 400
    assert "Messages cannot be empty" in response.json()["detail"]

def test_chat_pydantic_validation():
    # Send invalid payload (missing messages field)
    response = client.post("/api/chat", json={})
    assert response.status_code == 422 # Pydantic validation error
