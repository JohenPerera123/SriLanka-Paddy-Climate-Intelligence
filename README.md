# Sri Lankan Paddy Yield Prediction & Climate Intelligence Platform

## Project Overview
This project combines historical Sri Lankan paddy yield data, local rainfall, and large-scale climate variability indices (ONI, DMI) to provide predictive analytics and business intelligence for agricultural planning. 

The platform features a modern Web Application, enabling interactive visualization of historical data, predictions of future yields based on climate scenarios, and a foundation for a future AI Assistant.

## Architecture
- **Frontend:** React, Vite, TypeScript, Tailwind CSS
- **Backend:** FastAPI, Python
- **ML Engine:** Scikit-learn (XGBoost)
- **Data Layers:** Leaflet (Maps), Recharts (2D), React Three Fiber (3D)

## Project Structure
```
SriLanka-Paddy-Climate-Intelligence/
├── frontend/         # React Application
├── backend/          # FastAPI Application
├── models/           # Trained ML Models (.pkl)
├── data/             # Raw and Processed Datasets
├── reports/          # EDA & Model Evaluation Reports
├── docs/             # Project Documentation
├── src/              # ML and Analysis Scripts
└── README.md
```

## Setup Instructions

### Git Setup
The repository is tracked via Git. Be sure not to commit `.env`, `node_modules/`, or large temporary caches.
```bash
git clone <repository-url>
cd SriLanka-Paddy-Climate-Intelligence
```

### Backend Setup (FastAPI)
1. Ensure Python 3.9+ is installed.
2. Install dependencies:
   ```bash
   pip install fastapi uvicorn pydantic scikit-learn pandas xgboost
   ```
3. Start the development server:
   ```bash
   cd backend
   uvicorn main:app --reload
   ```

### Frontend Setup (React + Vite)
1. Ensure Node.js 18+ is installed.
2. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
3. Configure environment variables (copy `.env.example` to `.env`).
4. Start the development server:
   ```bash
   npm run dev
   ```

## Development Commands
- **Backend Tests:** `python -m pytest backend/tests/`
- **Frontend Build:** `npm run build`

## Testing
- Backend health endpoints can be verified via `GET /api/health`.
- The frontend production bundle is verified via `npm run build`.
