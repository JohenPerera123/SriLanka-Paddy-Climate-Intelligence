# 🌾 Sri Lankan Paddy Climate Intelligence

### A Climate-Aware Data Science and Machine Learning System for Paddy Yield Analysis and Conditional Future Scenario Prediction

---

## 📌 Overview

The Sri Lankan Paddy Climate Intelligence system is an end-to-end data science web application that bridges the gap between historical agricultural data and global macro-climate drivers. Paddy (rice) production is the foundation of Sri Lanka's rural economy and food security, making it highly sensitive to seasonal rainfall variability. This project integrates localized yield records with major global climate indices—specifically the El Niño Southern Oscillation (ONI) and the Indian Ocean Dipole (DMI)—to train a machine learning prediction engine and provide deep exploratory analytics.

The system distinguishes between several analytical domains:
- **Historical Analysis:** Filtering and visualizing raw past records of yields and regional rainfall.
- **Climate Intelligence:** Tracking the historic variance of macro-climate indices like ENSO and IOD.
- **Business Intelligence:** Aggregating national and district-level trends into actionable KPI cards.
- **Spatial Exploration:** An interactive Map Explorer to visualize geographic distributions of historical agricultural outcomes.
- **Machine Learning Prediction:** Inferring expected yields using an XGBoost Regressor on historical datasets.
- **Model Comparison & Insights:** Exposing rigorous academic validation, cross-validation metrics, and statistical justifications for model selection.
- **AI Assistant:** A conversational interface powered by Google Gemini, capable of retrieving verified backend statistics without hallucination.

> **IMPORTANT:** 
> The system is **NOT** a meteorological weather forecasting system. Future predictions are **conditional scenario estimates**. They depend entirely on the user-provided projected climate inputs (e.g., rainfall, ONI, DMI).

---

## ✨ Key Features

- **District-Level Paddy Yield Analysis:** Explore yield variations across all 25 Sri Lankan districts.
- **Maha and Yala Seasonal Analysis:** Break down agricultural performance by the two major cultivation seasons.
- **Climate Intelligence Visualizations:** Track historic ONI / ENSO and DMI / IOD trends against rainfall.
- **Interactive Map Explorer:** Visualize the spatial distribution of paddy yields and rainfall via interactive choropleth maps.
- **XGBoost Yield Prediction:** Perform robust conditional future scenario predictions.
- **Rigorous Model Comparison:** View detailed cross-validation metrics, test metrics, error distributions, and statistical justifications comparing 7 different regression models.
- **AI Assistant:** Contextual chat interface powered by Gemini, integrated directly with the backend data services.
- **Responsive Dashboard:** Clean, glassmorphism-inspired UI with Recharts and Tailwind CSS.
- **REST API:** Fully decoupled FastAPI backend serving analytical endpoints.

---

## 🧠 Machine Learning Models

The machine learning pipeline predicts crop yields based on climate and spatial data, rigorously avoiding temporal data leakage through chronological splitting (Train: 1981–2015, Test: 2016–2024).

**Target Variable:** `yield_kg_per_ha` (Yield in kg/hectare)  
**Primary / Production Model:** XGBoost Regressor

### Evaluated Models & Comparison
An extensive academic comparison was conducted evaluating 7 algorithms:
1. Linear Regression
2. Ridge Regression
3. Random Forest
4. Extra Trees (Achieved lowest CV RMSE)
5. Gradient Boosting
6. XGBoost (Production)
7. CatBoost (Achieved lowest unseen Test RMSE)

**Model Selection Justification:**
While Extra Trees slightly outperformed in cross-validation and CatBoost performed best on the unseen test set, a **Wilcoxon signed-rank test** ($p = 0.3716, \alpha = 0.05$) confirmed no statistically significant difference between the absolute prediction errors of XGBoost and Extra Trees/CatBoost. Consequently, XGBoost was retained as the highly robust, production-integrated standard.

**Model Serialization:**
The XGBoost model is serialized as a complete `Scikit-Learn Pipeline`, executing:
- `ColumnTransformer` (`OneHotEncoder` for districts, `StandardScaler` for numeric features)
- `XGBoost Regressor`

**Verified Production Metrics (XGBoost on Unseen 2016-2024 Test Set):**
- **R²:** 0.4748
- **RMSE:** 661.89 kg/ha
- **MAE:** 515.54 kg/ha
- **MAPE:** 14.10%

---

## 📊 Dataset

The core processed dataset (`data/processed/paddy_climate_master.csv`) integrates agricultural records from national authorities with localized rainfall and global climate indices. 

- **Purpose**: Train the machine learning pipeline and supply historical exploration dashboards.
- **Number of records**: 2,200 (After processing)
- **District coverage**: All 25 administrative districts of Sri Lanka.
- **Year range**: 1981–2024
- **Time-related features**: `year`, `season` (Maha/Yala), `season_num`
- **Target variable**: `yield_kg_per_ha` (Yield in kg/hectare)
- **Climate variables**: `rainfall_mm`, `oni_mean`, `dmi_mean`
- **Engineered Features**: `rainfall_mm_sq` (to capture non-linear flooding impacts), and intra-seasonal statistical boundaries for climate indices (`oni_std`, `oni_min`, `oni_max`, `dmi_std`, `dmi_min`, `dmi_max`).
- **Missing values**: 73 missing yield targets were strictly dropped (not imputed) before fitting the ML model to ensure training only on historical ground truth.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    User([User]) --> UI[React + TypeScript Frontend]
    UI -->|Axios / React Query| API[FastAPI REST API]
    
    subgraph FastAPI Backend
        API --> AS[Data Service / ML Service]
        API --> AI[AI Chat Service]
    end
    
    AI -->|LLM Prompting| Gemini[Google Gemini API]
    AS -->|Data Lookup & Imputation| Pipe[Pandas Dataset & XGBoost Pipeline]
    Pipe -->|Inference / Aggregation| API
    API -->|Prediction / Analytics Response| UI
    UI -->|Render| FrontViz[Recharts / Leaflet Maps]
```

---

## 🛠️ Technology Stack

**Frontend:**
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Recharts (Data Visualization)
- React Leaflet (Interactive Maps)
- Axios & React Query (Data Fetching)
- Lucide React (Icons)
- React Router DOM

**Backend & Machine Learning:**
- Python 3.10+
- FastAPI & Uvicorn
- Pydantic (Schema Validation)
- Pandas & NumPy (Data Manipulation)
- Scikit-learn (Pipelines, Metrics, Cross-validation)
- XGBoost (Prediction Engine)
- Joblib (Model Serialization)
- Pytest (Automated Testing)
- Google Generative AI (Gemini Assistant Integration)

---

## 📁 Project Structure

```text
SriLanka-Paddy-Climate-Intelligence/
│
├── backend/            # FastAPI server
│   ├── schemas/        # Pydantic data models & validation
│   ├── services/       # AI, ML inference, and Data aggregation logic
│   ├── tests/          # Pytest suite
│   └── main.py         # API Routing definitions
│
├── frontend/           # React SPA (Vite)
│   ├── src/
│   │   ├── api/        # Axios client & TypeScript definitions
│   │   ├── assets/     # GeoJSON and static assets
│   │   ├── components/ # Reusable UI components
│   │   ├── hooks/      # React Query hooks
│   │   └── pages/      # Route-level views (Dashboard, Map Explorer, etc.)
│
├── data/               # Raw and processed CSV datasets
├── models/             # Serialized production models (best_yield_model.pkl)
├── src/                # Offline ML training & comparison scripts
├── docs/               # Final project reports and verification checklists
├── requirements.txt    # Python dependencies
├── .env.example        # Environment variable template
└── README.md           # Project documentation
```

---

## 🔌 Backend API Routes

The FastAPI backend exposes the following functional endpoints:

| Method | Endpoint | Purpose | Request Body |
|---|---|---|---|
| GET | `/api/health` | System health check. | - |
| GET | `/api/districts` | Returns a list of all 25 supported Sri Lankan districts. | - |
| GET | `/api/summary` | Returns top-level KPI overview statistics. | - |
| GET | `/api/bi` | Returns aggregated data for business intelligence charts. | - |
| GET | `/api/climate` | Retrieves historical macro-climate indices. | - |
| GET | `/api/history` | Fetches filtered raw historical data records. | - |
| GET | `/api/model-insights` | Exposes underlying model validation metrics (RMSE, MAE, R²). | - |
| GET | `/api/model-comparison` | Exposes rigorous model comparison statistics, CV rankings, and selection justification. | - |
| POST | `/api/predict` | Executes the XGBoost ML inference pipeline. | `PredictRequest` (District, Year, Season, Rainfall, ONI, DMI) |
| POST | `/api/chat` | Proxies natural language queries to the Gemini AI Assistant. | `ChatRequest` (Array of messages) |

---

## 🖥️ Frontend Pages

- **Dashboard (`Dashboard.tsx`)**: Top-level application entry point featuring KPI cards, National Yield trends, and Top Performing District comparisons.
- **Business Intelligence (`BIPage.tsx`)**: In-depth analytical views comparing seasonal performance and correlations.
- **Climate Intelligence (`ClimatePage.tsx`)**: Dedicated visualizations for historic macro-climate parameters (ONI and DMI) and rainfall variance.
- **Historical Analysis (`HistoryPage.tsx`)**: A data explorer allowing researchers to filter the raw 1981-2024 dataset via cascading dropdowns.
- **Map Explorer (`MapPage.tsx`)**: An interactive Leaflet-based map rendering choropleth distributions of agricultural yields and rainfall across all 25 districts.
- **Prediction (`PredictionPage.tsx`)**: An interactive form to submit conditional scenarios and view instantaneous XGBoost predictions alongside dynamic parameter visualizations.
- **Model Insights (`ModelInsightsPage.tsx`)**: A deep-dive page detailing the academic model comparison experiment, error distributions, and the statistical justification (Wilcoxon test) behind the XGBoost production model.
- **AI Assistant (`AIAssistantPage.tsx`)**: A contextual chat interface utilizing generative AI to answer natural language questions about the agricultural dataset.
- **About (`AboutPage.tsx`)**: Project overview and documentation.

---

## 🤖 AI Assistant

The platform integrates a conversational **AI Assistant** powered by Google Gemini.
- **Purpose**: Answer complex, natural language questions regarding Sri Lankan agriculture and climate dependencies.
- **Backend Integration**: The Assistant securely passes natural language through the `/api/chat` endpoint, utilizing tools to query backend data services dynamically. It extracts factual records from the master dataset.
- **Limitations**: The AI is instructed strictly to use the provided data tools and abstain from hallucinating statistical facts not present in the dataset.

---

## 🗺️ Visualization & Map Explorer

The **Map Explorer** visualizes the geographic distribution of paddy production and rainfall.
- **Displayed Information**: Uses a Sri Lanka GeoJSON file to render exact district boundaries.
- **Data Visualized**: Users can toggle between historical "Yield (kg/ha)" and "Rainfall (mm)".
- **Interaction**: The map utilizes choropleth coloring (darker colors = higher values) and provides detailed tooltips upon hover.
- **Coverage**: Fully supports and maps all 25 administrative districts in Sri Lanka securely normalized against the dataset.

---

## 🚀 Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+ & npm

### Environment Variables
1. Copy `.env.example` to `.env` in the project root.
2. Provide your `GEMINI_API_KEY` for the AI Assistant functionality.

### Backend Setup (Windows PowerShell)
```powershell
cd C:\SriLanka-Paddy-Climate-Intelligence
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Frontend Setup
```powershell
cd C:\SriLanka-Paddy-Climate-Intelligence\frontend
npm install
```

---

## ▶️ Running the Application

### 1. Start the Backend
From the project root (ensure the virtual environment is activated):
```powershell
uvicorn backend.main:app --reload
```
*API docs available at `http://localhost:8000/docs`*

### 2. Start the Frontend
In a new terminal window, navigate to the `frontend/` directory:
```powershell
npm run dev
```
*Application available at `http://localhost:5173`*

---

## 🔄 Model & Data Pipeline Flow

1. **Data**: Raw historical yields, localized rainfall, and global ONI/DMI indices are gathered.
2. **Preprocessing**: Extracted into `data/processed/paddy_climate_master.csv`, strictly isolating missing targets.
3. **Feature Engineering**: Deriving secondary seasonal variance metrics (`_sq`, `_std`, `_min`, `_max`).
4. **ML Model**: Model trained offline with strict 1981-2015 Chronological split using `TimeSeriesSplit` CV.
5. **Serialization**: XGBoost model and ColumnTransformer saved as `models/best_yield_model.pkl`.
6. **API Layer**: FastAPI loads the model globally. `/api/predict` accepts projected inputs and imputes necessary historical seasonal distributions.
7. **Frontend Visualization**: React queries the API and dynamically graphs the projected outcomes.

---

## 📋 Limitations

- **Predictive Ceiling**: An R² of 0.4748 indicates that macro-climate indices alone cannot perfectly explain agricultural yield variance (inherent noise).
- **Excluded Variables**: The dataset does not include critical socio-economic factors such as fertilizer application rates, pesticide usage, or modern irrigation improvements.
- **Conditional Forecasts**: The system does not predict next year's climate. Predictions are highly dependent on the accuracy of the user-provided climate scenarios.
- **Historical Boundaries**: The XGBoost model struggles to extrapolate extreme climate conditions vastly outside the 1981-2015 training boundary.

---

## 🔮 Future Improvements

- Integration with real-time NOAA or local meteorological APIs for live climate tracking.
- Incorporating satellite-derived NDVI (Normalized Difference Vegetation Index) features for high-resolution spatial yield estimation.
- Integration of agricultural supply chain variables (e.g., historical fertilizer subsidies or distribution volumes).
- Providing probabilistic predictions with confidence intervals for future scenarios.
- Implementing dedicated localized explainability (e.g., interactive SHAP value charts) directly within the UI.
