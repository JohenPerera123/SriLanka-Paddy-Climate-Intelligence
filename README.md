# 🌾 Sri Lankan Paddy Climate Intelligence

### A Climate-Aware Data Science and Machine Learning System for Paddy Yield Analysis and Conditional Future Scenario Prediction

---

## 📌 Overview

The Sri Lankan Paddy Climate Intelligence system is an end-to-end data science web application that bridges the gap between historical agricultural data and global macro-climate drivers. Paddy (rice) production is the foundation of Sri Lanka's rural economy and food security, making it highly sensitive to seasonal rainfall variability. This project integrates localized yield records with major global climate indices—specifically the El Niño Southern Oscillation (ONI) and the Indian Ocean Dipole (DMI)—to train an XGBoost machine learning model.

The system clearly distinguishes between several analytical domains:
- **Historical Analysis:** Filtering and visualizing raw past records of yields and regional rainfall.
- **Climate Intelligence:** Tracking the historic variance of macro-climate indices like ENSO and IOD.
- **Business Intelligence:** Aggregating national and district-level trends into actionable KPI cards.
- **Machine Learning Prediction:** Inferring expected yields using an XGBoost Regressor on historical datasets.
- **Future Conditional Scenario Estimation:** A programmatic workflow allowing users to inject hypothetical future climate parameters to estimate potential agricultural outcomes.

> **IMPORTANT:** 
> The system is **NOT** a meteorological weather forecasting system. Future predictions are **conditional scenario estimates**. They depend entirely on the user-provided projected climate inputs (e.g., rainfall, ONI, DMI).

---

## ✨ Project Highlights

- District-level paddy yield analysis
- Maha and Yala seasonal analysis
- Rainfall analysis
- ONI / ENSO analysis
- DMI / IOD analysis
- Historical data exploration
- XGBoost yield prediction
- Future scenario prediction
- Interactive dashboards
- Climate intelligence visualizations
- AI Assistant / chat functionality (Powered by Gemini)
- Responsive frontend
- REST API

---

## 📸 Screenshots

*(Placeholders for future UI screenshots)*

- `docs/screenshots/dashboard.png`
- `docs/screenshots/climate.png`
- `docs/screenshots/history.png`
- `docs/screenshots/prediction.png`
- `docs/screenshots/model-insights.png`

---

## 📊 Dataset

The core processed dataset (`data/processed/paddy_climate_master.csv`) integrates agricultural records from national authorities with localized rainfall and global climate indices. 

- **Number of records**: 2,200
- **District count**: 25
- **Year range**: 1981–2024
- **Seasons**: Maha and Yala
- **Target variable**: `yield_kg_per_ha` (Yield in kg/hectare)
- **Climate variables**: Rainfall (mm), Oceanic Niño Index (ONI), Dipole Mode Index (DMI)
- **Missing values**: 73 missing yield targets (filtered during model training)

---

## 🧠 Machine Learning

The machine learning pipeline is designed to predict crop yields based on climate and spatial data, rigorously avoiding temporal data leakage.

**Pipeline Flow:**
Data Preprocessing → Feature Engineering → Train/test methodology → Hyperparameter tuning → Model training → Evaluation → Model serialization → FastAPI inference

**Target Variable:** `yield_kg_per_ha`  
**Model:** XGBoost Regressor

Because agricultural data is heavily time-dependent, random train/test splitting was avoided.
- **Chronological Split:** 1981–2015 for training, 2016–2024 for testing
- **Hyperparameter Tuning:** `RandomizedSearchCV` paired with `TimeSeriesSplit(n_splits=5)`

**Model Serialization:**
The model is serialized as a complete `Scikit-Learn Pipeline`, ensuring that data transformations are executed seamlessly during inference.
- `ColumnTransformer` (`OneHotEncoder` for districts, `StandardScaler` for numeric features)
- `XGBoost Regressor`

**Verified Metrics:**
- **R² = 0.4748**: The model explains approximately 47.48% of the variance in the unseen test target. *(Note: R² represents explained variance, not accuracy)*.
- **RMSE = 661.89 kg/ha**: The average magnitude of the prediction error.

---

## 🔬 Features

The model utilizes 13 features. Global climate indices (ONI/DMI) are recorded monthly, but agriculture is seasonal. To bridge this, features were engineered to capture intra-seasonal variance:

- `district`: The administrative district (Spatial factor).
- `year`: The cultivation year (Temporal factor, captures slow technological advancements).
- `season_num`: Maha (0) or Yala (1).
- `rainfall_mm`: Total seasonal rainfall.
- `rainfall_mm_sq`: Squared rainfall to capture non-linear parabolic effects (e.g., flooding).
- `oni_mean`: Average Oceanic Niño Index across the season.
- `oni_std`: Standard deviation of ONI (intra-seasonal volatility).
- `oni_min`: Minimum ONI boundary.
- `oni_max`: Maximum ONI boundary.
- `dmi_mean`: Average Dipole Mode Index.
- `dmi_std`: Standard deviation of DMI.
- `dmi_min`: Minimum DMI boundary.
- `dmi_max`: Maximum DMI boundary.

---

## 🔮 Future Scenario Prediction

A critical requirement of the system is the ability to forecast yields for future years (e.g., 2027) where exact historical climate variance data does not exist. 

**User provides:**
- District
- Year
- Season
- Seasonal rainfall (projected)
- ONI mean (projected)
- DMI mean (projected)

**Imputation Methodology:**
For future years, the backend estimates the hidden climate dispersion variables using historical seasonal statistics.
- `oni_std` / `dmi_std`: Imputed as the historical mean standard deviation for the requested season.
- min/max boundaries (`oni_min`, `oni_max`, `dmi_min`, `dmi_max`): Imputed by calculating the average historical distance from the corresponding mean, and applying that exact distance to the user-provided mean.
- The resulting structurally valid 13-feature vector is passed through the serialized XGBoost pipeline.

**Make it extremely clear: This is NOT a weather forecast.** It is a climate-conditioned agricultural scenario estimate based on user projections.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    User([User]) --> UI[React + TypeScript Frontend]
    UI -->|Axios / React Query| API[FastAPI REST API]
    
    subgraph FastAPI Backend
        API --> AS[Data Service / ML Service]
    end
    
    AS -->|Data Lookup & Imputation| Pipe[Pandas Dataset + Serialized XGBoost Pipeline]
    Pipe -->|Inference| API
    API -->|Prediction / Analytics Response| UI
    UI -->|Render| FrontViz[Frontend Visualization]
```

---

## 🛠️ Technology Stack

### Backend / Machine Learning
- Python
- FastAPI
- Pydantic
- Pandas
- NumPy
- Scikit-learn
- XGBoost
- Joblib
- Pytest

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Recharts & Leaflet (Maps)
- Axios
- React Query
- Lucide React
- React Router

---

## 📁 Project Structure

```text
SriLanka-Paddy-Climate-Intelligence/
│
├── backend/            # FastAPI server, routers, services, Pydantic schemas, and tests
├── frontend/           # React SPA, Tailwind styles, Recharts, API client
├── data/               # Raw and processed CSV datasets
├── models/             # Serialized best_yield_model.pkl
├── src/                # Offline ML training scripts
├── docs/               # Final project reports and verification checklists
├── requirements.txt    # Python dependencies
├── .env.example        # Environment variable template
└── README.md           # Project documentation
```

---

## 🔌 API Documentation

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/summary` | Returns KPI overview statistics |
| GET | `/api/bi` | Returns aggregated data for business intelligence charts |
| GET | `/api/districts` | Lists unique districts available |
| GET | `/api/climate` | Retrieves historical macro-climate indices |
| GET | `/api/history` | Fetches filtered raw historical data records |
| POST | `/api/predict` | Executes the XGBoost ML inference pipeline |
| GET | `/api/model-insights`| Exposes underlying model validation metrics |
| POST | `/api/chat` | Proxies natural language queries to the Gemini AI Assistant |

**Example `POST /api/predict` Payload (Future Scenario):**
```json
{
  "district": "Colombo",
  "year": 2027,
  "season": "Maha",
  "rainfall_mm": 450.0,
  "oni_mean": 0.5,
  "dmi_mean": -0.2
}
```

---

## 🖥️ Frontend Pages

- **Dashboard**: Top-level application entry point featuring KPI cards, National Yield trends, and Top Performing District comparisons.
- **Climate Intelligence**: Dedicated visualizations for historic macro-climate parameters (ONI and DMI) and rainfall variance.
- **Historical Analysis**: A data explorer allowing researchers to filter the raw 1981-2024 dataset via cascading dropdowns.
- **Prediction**: An interactive form to submit conditional scenarios and view instantaneous XGBoost predictions alongside dynamic parameter visualizations.
- **AI Assistant**: A contextual chat interface utilizing generative AI to answer natural language questions about the agricultural dataset.

---

## 🎨 UI / UX

- **Agricultural Deep Green Theme**: A curated color palette matching the domain.
- **Responsive Design**: Mobile-friendly grids and flexible layouts.
- **Interactive Charts**: Hover states, tooltips, and dynamic rendering via Recharts.
- **KPI Cards**: Clean, glassmorphism-inspired aesthetic for vital statistics.
- **No Page-Level Horizontal Scrolling**: Fluid constraints (`min-w-0`, `flex-wrap`) ensure the UI remains contained within the viewport across all standard breakpoints.

---

## 📈 Results

| Metric | Result |
|---|---:|
| **R²** | 0.4748 |
| **RMSE** | 661.89 kg/ha |
| **Dataset Records** | 2,200 |
| **Districts** | 25 |
| **Historical Period** | 1981–2024 |
| **Backend Tests** | 18/18 Passed |
| **Frontend Build** | 0 Errors (Passed) |

---

## 🚀 Installation

### Prerequisites
- Python 3.10+
- Node.js 18+ & npm

### Backend Environment Setup (Windows PowerShell)

```powershell
cd C:\SriLanka-Paddy-Climate-Intelligence
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Frontend Environment Setup

```powershell
cd frontend
npm install
```

---

## 🔑 Environment Variables

The project utilizes an `.env` file for secure configuration (primarily for the Gemini AI Assistant). 

1. Copy `.env.example` to a new file named `.env` in the root directory.
2. Replace the placeholder values with your actual API keys.

**IMPORTANT SECURITY RULES:**
- Never commit `.env` to version control (it is safely included in `.gitignore`).
- Never expose Gemini/API keys in public documentation.

---

## ▶️ Running the Application

**Start the Backend:**
*(From the project root with the virtual environment activated)*
```powershell
uvicorn backend.main:app --reload
```
*API docs available at `http://localhost:8000/docs`*

**Start the Frontend:**
*(From the `frontend/` directory)*
```powershell
npm run dev
```
*Application available at `http://localhost:5173`*

---

## 🧪 Testing Commands

**Backend (Pytest):**
```powershell
python -m pytest backend/tests -v
```

**Frontend (TypeScript/Vite Build Verification):**
```powershell
cd frontend
npm run build
```

---

## 📚 Academic Documentation

The repository contains formal academic documentation outlining the methodology, system design, and validation processes:

- `docs/final_project_report.md` - Complete university capstone report.
- `docs/final_validation_report.md` - Summary of end-to-end system testing.
- `docs/report_verification_checklist.md` - Audit checklist verifying documentation accuracy against the codebase.

---

## 📋 Limitations

- **Moderate predictive performance**: R² = 0.4748 indicates that climate alone cannot perfectly explain agricultural yield.
- **Climate-only / limited feature space**: The dataset relies entirely on macro-climate metrics and spatial definitions.
- **Socioeconomic exclusion**: No variables for fertilizer application data, soil characteristics, or pest/disease outbreaks are included.
- **Future Dependency**: Future predictions depend entirely on the accuracy of user-provided climate scenarios. 
- **Not a meteorological forecasting system**.

---

## 🔮 Future Work

- Real-time climate data integration (NOAA API integration).
- Satellite/NDVI features for high-resolution spatial yield estimation.
- Additional agricultural variables (fertilizer volume, irrigation coverage).
- Probabilistic prediction / Prediction uncertainty intervals.
- Advanced temporal models (e.g., LSTMs or Transformers).
- Integrated SHAP explainability within the frontend UI.

---

## 🎓 Academic Note

This repository was developed as a university Data Science capstone project, demonstrating full-stack engineering, machine learning lifecycle management, and climate-aware data integration.

---

## 📜 License

License information will be added before public distribution.
