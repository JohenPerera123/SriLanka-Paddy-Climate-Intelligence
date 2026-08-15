# Phase 5: Web Application Architecture

## 1. Overall Architecture
The platform is built on a decoupled full-stack architecture separating the frontend client, the backend API, and the ML prediction services.
- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** FastAPI + Uvicorn
- **Data & ML Layer:** Scikit-learn Pipeline (XGBoost), Pandas

## 2. Frontend Stack
- **Framework:** React 18
- **Build Tool:** Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS, `clsx`, `tailwind-merge`
- **Routing:** React Router v6
- **Data Fetching:** Axios, `@tanstack/react-query`
- **Visualization:** Recharts (2D Charts), React-Leaflet (Maps), `@react-three/fiber` (3D Elements)
- **Icons:** `lucide-react`

## 3. Backend Stack
- **Framework:** FastAPI
- **Server:** Uvicorn
- **Validation:** Pydantic
- **ML Loading:** `joblib`

## 4. API Structure
The API endpoints are modularized:
- `GET /api/health` - Server health check.
- `GET /api/districts` - Retrieves available districts.
- `GET /api/summary` - Key Performance Indicators for the dashboard.
- `POST /api/predict` - Accepts climate inputs, invokes `best_yield_model.pkl`, and returns predicted yield.
- `GET /api/climate`, `/api/bi`, `/api/history`, `/api/ai` - Foundations for data serving.

## 5. UI Navigation
The application provides intuitive routing:
- `/` - Dashboard
- `/explore/map` - Sri Lanka Interactive Map
- `/prediction` - Yield Prediction Interface
- `/bi` - Business Intelligence Insights
- `/explore/climate` - Climate Intelligence
- `/explore/history` - Historical Analysis
- `/model-insights` - Model Explainability
- `/ai-assistant` - Future AI Agent integration
- `/about` - Project information

## 6. 3D and Map Strategy
- **Map:** Uses Leaflet to render Sri Lankan districts.
- **3D:** Uses React Three Fiber for a lightweight, interactive agricultural/globe visualization on the Dashboard to ensure the platform feels modern and technologically advanced without sacrificing performance.

## 7. Environment Configuration
- Uses `.env` for local secrets.
- `VITE_API_BASE_URL` dictates the backend API location for the React client.
- `.env.example` provides the template.

## 8. Git Strategy
- Repository initialized on the `main` branch.
- Standard exclusions applied via `.gitignore` (`node_modules/`, `__pycache__`, `.env`, etc.).
- ML model and raw datasets remain untracked or tracked depending on final Git LFS decisions, but caches and secrets are strictly ignored.
