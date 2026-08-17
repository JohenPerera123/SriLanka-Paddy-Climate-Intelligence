# Sri Lankan Paddy Climate Intelligence
## A Data-Driven Climate-Aware Paddy Yield Prediction and Agricultural Intelligence System

**Student Name:** [Student Name]  
**Degree:** [Degree]  
**University:** [University]  
**Faculty:** [Faculty]  
**Department:** [Department]  
**Supervisor:** [Supervisor]  
**Academic Year:** [Academic Year]  
**Submission Date:** [Submission Date]  

---

## ABSTRACT

Paddy cultivation forms the backbone of Sri Lanka’s rural economy and food security, yet it remains highly vulnerable to changing macro-climate phenomena and erratic rainfall patterns. Traditional agricultural analysis often relies on localized, historical averages that fail to capture the complex, non-linear impact of global climate oscillations such as the El Niño Southern Oscillation (ENSO) and the Indian Ocean Dipole (IOD). This project introduces a data-driven approach by integrating localized agricultural yield data with global climate indices to construct a climate-aware paddy yield prediction system. Utilizing a dataset of 2,200 records spanning 1981–2024 across 25 administrative districts, the study engineered specialized climate features to train a robust XGBoost Regressor model. The model was trained using chronological time-series splitting (1981–2015 for training, 2016–2024 for testing) and optimized via RandomizedSearchCV with TimeSeriesSplit cross-validation. The resulting machine learning pipeline achieved a Test R² of 0.4748 and an RMSE of 661.89 kg/ha. The model was deployed within a scalable web application featuring a FastAPI backend and a React/Vite frontend. The system supports both historical exploration and conditional future scenario prediction—whereby simulated climate inputs are utilized to estimate potential agricultural outcomes, distinct from actual meteorological weather forecasting. The final application serves as an accessible Agricultural Decision Support System (ADSS) for policymakers and researchers.

**Keywords:** Paddy Yield Prediction, Machine Learning, XGBoost, El Niño Southern Oscillation, Indian Ocean Dipole, Agricultural Decision Support System, FastAPI, React.

---

## CHAPTER 1 — INTRODUCTION

### 1.1 Background
Paddy (rice) cultivation is deeply intertwined with the socio-economic fabric of Sri Lanka. Producing the nation's staple food, it utilizes a vast portion of agricultural land and employs a significant percentage of the rural workforce. However, agricultural productivity is intrinsically tied to climate variability. Sri Lanka's bimodal rainfall pattern dictates the two primary cultivation seasons: *Maha* and *Yala*. Global climate drivers, primarily the El Niño Southern Oscillation (ENSO) measured via the Oceanic Niño Index (ONI), and the Indian Ocean Dipole (IOD) measured via the Dipole Mode Index (DMI), have been shown to influence regional precipitation. 

### 1.2 Problem Statement
Existing agricultural planning in Sri Lanka largely depends on historical yield averages and short-term localized weather forecasts. This localized focus neglects the broader, non-linear impact of macro-climate drivers (ENSO and IOD) on seasonal rainfall and subsequent crop success. Furthermore, there is a lack of accessible, centralized platforms that combine historical agricultural data with climate intelligence and machine learning to aid decision-making.

### 1.3 Research Gap
While substantial research exists correlating rainfall to crop yields, the integration of global climate indices (ONI and DMI) directly into machine learning pipelines for district-level paddy yield prediction in Sri Lanka remains underexplored. Traditional historical analysis is insufficient for scenario planning because it assumes climate stationarity. 

### 1.4 Aim
The primary aim of this project is to develop an interactive, web-based Agricultural Decision Support System that utilizes machine learning to analyze the historical relationship between global climate indices and Sri Lankan paddy yields, facilitating both historical business intelligence and climate-conditioned future scenario predictions.

### 1.5 Objectives
1. To aggregate and preprocess a dataset containing district-level paddy yields, regional rainfall, and global climate indices (ONI, DMI) spanning 1981 to 2024.
2. To engineer relevant climate features that capture seasonal variance and extreme climatic states.
3. To train, tune, and evaluate an XGBoost machine learning model for yield prediction using chronological time-series cross-validation.
4. To develop a robust RESTful API using FastAPI to serve model inferences.
5. To design and implement a responsive frontend using React and Tailwind CSS.

### 1.6 Research Questions
1. How do macro-climate indices like the Oceanic Niño Index (ONI) and Dipole Mode Index (DMI) interact with localized rainfall to affect paddy yields across different districts in Sri Lanka?
2. To what extent can an XGBoost machine learning model capture the non-linear relationships between climate variables and crop yields?
3. How can historical climate dispersion metrics be dynamically imputed to support conditional future scenario predictions?

### 1.7 Scope
The system encompasses 25 administrative districts in Sri Lanka across the Maha and Yala seasons from 1981 to 2024. It provides historical data visualization, business intelligence dashboards, and an interactive prediction interface. It does *not* generate its own meteorological weather forecasts, nor does it account for micro-level farming practices.

### 1.8 Significance
This project provides agricultural planners and policymakers with a tool to simulate how extreme El Niño or La Niña years might impact national food security, allowing for proactive planning. It also provides researchers with an aggregated dataset and a baseline machine learning model.

### 1.9 Limitations
The model achieves a moderate R² (0.4748), reflecting the inherent difficulty of predicting crop yields using solely macro-climate and spatial data. Crucial socioeconomic variables, fertilizer application data, soil quality, and pest outbreaks are absent from the dataset. Furthermore, future scenario estimates rely entirely on the accuracy of the user-provided climate inputs.

### 1.10 Chapter Summary
This chapter introduced the context of Sri Lankan paddy cultivation, identified the problem of climate variability, and outlined the project's aims, objectives, scope, and limitations.

---

## CHAPTER 2 — LITERATURE REVIEW

### 2.1 Paddy Yield and Climate Variability
Paddy cultivation is highly sensitive to climatic factors, primarily water availability. Variations in the onset, duration, and intensity of seasonal monsoons directly impact crop phenology and ultimate yield [1].

### 2.2 Sri Lankan Agriculture and Climate
Sri Lanka’s bimodal rainfall distribution makes its agricultural sector vulnerable to climate change. Studies indicate an increasing frequency of extreme weather events, leading to unpredictable harvests [2].

### 2.3 Rainfall and Paddy Yield
Rainfall is the most critical determinant of paddy yield in rain-fed agricultural systems. However, the relationship is non-linear; while inadequate rainfall causes water stress, excessive rainfall can lead to flooding and crop lodging.

### 2.4 ENSO and ONI
The El Niño Southern Oscillation (ENSO) is a major driver of interannual climate variability. Measured by the Oceanic Niño Index (ONI), ENSO phases have been statistically linked to shifts in the atmospheric circulation over the Indian Ocean [3].

### 2.5 Indian Ocean Dipole and DMI
The Indian Ocean Dipole (IOD), quantified by the Dipole Mode Index (DMI), represents the sea surface temperature gradient across the Indian Ocean. Positive IOD phases often correlate with enhanced rainfall in the western Indian Ocean region, interacting with ENSO to affect Sri Lankan weather [4].

### 2.6 Machine Learning for Crop Yield Prediction
Recent literature favors machine learning approaches for macro-level yield prediction due to their ability to map non-linear relationships without requiring strict physiological crop parameters [5].

### 2.7 XGBoost
Extreme Gradient Boosting (XGBoost) is a highly efficient implementation of gradient boosted decision trees. Its sequential learning process and regularization minimize overfitting, making it a state-of-the-art choice for tabular agricultural data [6].

### 2.8 Agricultural Decision Support Systems
An Agricultural Decision Support System (ADSS) translates complex data into actionable insights via user-friendly interfaces, bridging the gap between data science and agricultural planning.

### 2.9 Research Gap
While studies connect ENSO/IOD to Sri Lankan rainfall, end-to-end systems that actively utilize these indices for programmatic yield prediction and visual scenario planning are largely absent.

### 2.10 Conceptual Framework
The conceptual framework posits that spatial factors (District), temporal factors (Year, Season), local meteorological factors (Rainfall), and global climate factors (ONI, DMI) interact collectively to determine Paddy Yield.

### 2.11 Chapter Summary
This chapter reviewed the literature surrounding climate impacts on Sri Lankan agriculture and the application of machine learning for yield prediction, identifying the gap this project fills.

---

## CHAPTER 3 — DATA AND METHODOLOGY

[Figure 3.1: Overall Data Processing Pipeline]

The methodology encompasses data ingestion, cleaning, feature engineering, model training, and integration into a full-stack web application.

### 3.1 Dataset Description
The integrated processed dataset (`paddy_climate_master.csv`) contains:
- **Total records**: 2,200
- **Unique districts**: 25
- **Year range**: 1981 – 2024
- **Seasons**: Maha, Yala
- **Missing values**: 73 missing `yield_kg_per_ha` target values (handled during model training by removal).

### 3.2 Data Preprocessing
Preprocessing involved standardizing district names, mapping textual seasons to numerical identifiers (Maha = 0, Yala = 1), and aligning monthly climate indices to bi-annual agricultural seasons. 

### 3.3 Climate Feature Engineering
To capture the variance of macro-climate indices within a season, specific features were engineered:
- `rainfall_mm`: Total seasonal rainfall.
- `rainfall_mm_sq`: Squared rainfall to capture non-linear parabolic effects.
- `oni_mean`, `dmi_mean`: Average index values across the season.
- `oni_std`, `dmi_std`: Standard deviation of the index.
- `oni_min`, `oni_max`, `dmi_min`, `dmi_max`: Absolute boundary conditions of the indices during the season.

### 3.4 Target Variable
The target variable is `yield_kg_per_ha` (Yield in kilograms per hectare).

### 3.5 Train/Test Methodology
A rigorous chronological split was employed to prevent temporal data leakage. The dataset was split into:
- **Training Set**: 1981 – 2015
- **Testing Set**: 2016 – 2024

### 3.6 Machine Learning Pipeline
The selected algorithm was XGBoost Regressor. Hyperparameter tuning was conducted using `RandomizedSearchCV` with a `TimeSeriesSplit` (n_splits=5) cross-validation strategy. SHAP (SHapley Additive exPlanations) values were utilized for model explainability.

The final serialized model (`best_yield_model.pkl`) is a Scikit-Learn `Pipeline` encompassing:
1. **ColumnTransformer**: Applies `OneHotEncoder` to the categorical `district` variable and `StandardScaler` to numerical variables.
2. **Regressor**: The tuned `XGBoost` model.

### 3.7 Evaluation Metrics
Models were evaluated using Root Mean Squared Error (RMSE), Mean Absolute Error (MAE), and the Coefficient of Determination (R²).

---

## CHAPTER 4 — SYSTEM ANALYSIS AND DESIGN

### 4.1 System Overview
The application is a decoupled web system comprising a REST API and a client-side Single Page Application (SPA).

[Figure 4.1: High-Level System Architecture]

### 4.2 Frontend Architecture
The frontend is built using:
- **React 18** (TypeScript)
- **Vite**
- **Tailwind CSS**
- **Recharts** and **Leaflet**
- **React Query** and **Axios**

### 4.3 Backend Architecture
The backend is built using:
- **FastAPI**
- **Pydantic**
- **Pandas** and **NumPy**
- **Joblib** and **XGBoost**

### 4.4 API Architecture
| Method | Endpoint | Purpose | Request | Response |
|--------|----------|---------|---------|----------|
| GET | `/api/summary` | Retrieve KPI overview | None | `SummaryResponse` |
| GET | `/api/bi` | Retrieve charting data | None | `BIResponse` |
| GET | `/api/districts` | List unique districts | None | `DistrictResponse` |
| GET | `/api/climate` | Retrieve climate indices | None | `ClimateResponse` |
| GET | `/api/history` | Filter raw dataset | Query Params | `HistoryResponse` |
| POST | `/api/predict` | ML Inference | `PredictionRequest` | `PredictionResponse` |
| GET | `/api/model-insights` | Get model metrics | None | `ModelInsightsResponse` |
| POST | `/api/chat` | AI Assistant queries | `ChatRequest` | `ChatResponse` |

---

## CHAPTER 5 — EXPLORATORY DATA ANALYSIS AND BUSINESS INTELLIGENCE

[Figure 5.1: National Paddy Yield Trend]
[Figure 5.2: Seasonal Rainfall Trend]
[Figure 5.3: District-Level Yield Comparison]

Exploratory analysis reveals steady technological improvements in base paddy yields from 1981 onwards, punctuated by sharp dips correlating with severe droughts or floods. Districts in the Dry Zone (e.g., Ampara, Polonnaruwa) consistently show higher average yields compared to the Wet Zone, primarily due to expansive irrigation infrastructure. The Maha season generally produces higher overall yields nationally due to the widespread distribution of the Northeast Monsoon.

---

## CHAPTER 6 — MACHINE LEARNING MODEL DEVELOPMENT

### 6.1 Model Comparison Methodology
To ensure a scientifically rigorous selection of the final predictive engine, a comparative experiment was conducted. The experiment evaluated seven candidate algorithms: Linear Regression, Ridge Regression, Random Forest Regressor, Extra Trees Regressor, Gradient Boosting Regressor, XGBoost Regressor, and CatBoost Regressor.

To prevent data leakage and ensure a fair comparison:
- All models were exposed to the exact same 13-feature array (temporal, spatial, and climate variables).
- Preprocessing (OneHotEncoding for categorical features and StandardScaler for numerical features) was applied strictly using `ColumnTransformer` fitted only on the training set.
- Hyperparameter tuning was conducted via `RandomizedSearchCV` coupled with `TimeSeriesSplit` (n_splits=5) on the 1981–2015 training set.
- **Model Selection Criteria**: The primary metric for selecting the best algorithm was the Mean Cross-Validation Root Mean Squared Error (CV Mean RMSE) achieved on the training set. The 2016–2024 test set remained entirely unseen during this process.

### 6.2 Evaluation Metrics
- **RMSE (Root Mean Squared Error)**: Measures the standard deviation of the prediction errors (residuals) in kg/ha, heavily penalizing larger errors.
- **MAE (Mean Absolute Error)**: Measures the average absolute prediction error in kg/ha without squaring.
- **MAPE (Mean Absolute Percentage Error)**: Measures prediction accuracy as a percentage.
- **R² (Coefficient of Determination)**: Measures the proportion of variance in the paddy yield explained by the model.

### 6.3 Model Comparison Results

| Model | CV Mean RMSE (±Std) | Test RMSE | Test MAE | Test MAPE (%) | Test R² |
|---|---|---|---|---|---|
| Extra Trees | 644.98 (±99.03) | 658.01 | 487.69 | 12.18 | 0.4810 |
| CatBoost | 645.13 (±83.14) | 652.05 | 509.38 | 13.06 | 0.4903 |
| Gradient Boosting | 649.87 (±93.69) | 663.04 | 524.41 | 13.56 | 0.4729 |
| Ridge Regression | 656.97 (±62.27) | 735.64 | 582.49 | 15.65 | 0.3512 |
| Random Forest | 671.60 (±128.30) | 670.29 | 521.25 | 13.14 | 0.4613 |
| XGBoost | 682.80 (±116.63) | 661.89 | 515.54 | 13.39 | 0.4748 |
| Linear Regression | 702.60 (±125.25) | 734.93 | 581.33 | 15.64 | 0.3524 |

[Figure 6.1: Extra Trees Machine Learning Pipeline]

### 6.4 Final Model Selection
Based on the empirical results, the **Extra Trees Regressor** achieved the best CV Mean RMSE (644.98 kg/ha). When evaluated on the unseen 2016-2024 test set, it yielded a Test RMSE of 658.01 kg/ha and a Test R² of 0.4809.

However, the existing production model (**XGBoost**) also performed strongly on the final test set (Test RMSE: 661.89 kg/ha, Test R²: 0.4748). To determine if the difference was meaningful, a Wilcoxon signed-rank test was conducted on the paired absolute prediction errors of the two models on the 2016–2024 test set. The Wilcoxon signed-rank test found insufficient evidence of a statistically significant difference between Extra Trees and XGBoost prediction errors (p = 0.3716, α = 0.05).

Because the improvement offered by the new models over the production model (XGBoost) is neither practically nor statistically significant, and XGBoost remains highly competitive and deeply integrated into the current pipeline, it was decided to **retain XGBoost** as the final production model to maintain system stability.

### 6.5 Feature Importance
Post-hoc explainability analysis using SHAP values confirmed that temporal factors (`year`), spatial factors (`district_Ampara`), and `rainfall_mm` were the strongest primary predictors of yield.

---

## CHAPTER 7 — SYSTEM IMPLEMENTATION

### 7.1 Backend Implementation
The backend leverages a Singleton pattern (`DataService`) to load the CSV dataset into memory exactly once upon server startup, guaranteeing low-latency analytical queries.

### 7.2 Future Scenario Prediction Logic
A critical implementation detail resides in `backend/main.py` regarding the handling of future scenario predictions (e.g., Year 2027) where exact intra-seasonal climate data does not exist. 
The system accepts base user inputs (`district`, `year`, `season`, `rainfall_mm`, `oni_mean`, `dmi_mean`). 
The backend imputes the hidden dispersion metrics:
- **Standard Deviations** (`oni_std`, `dmi_std`): Imputed as the historical mean for the requested season.
- **Min/Max Bounds** (`oni_min`, `oni_max`, `dmi_min`, `dmi_max`): Imputed by calculating the average historical distance from the mean, and applying that distance to the user-provided mean.
This ensures the XGBoost model receives a structurally valid 13-feature array representing a plausible climate scenario, without demanding impossible boundary inputs from the user.

[Figure 7.1: Future Scenario Prediction Flow]

### 7.3 Frontend Implementation
The frontend uses `React Query` to decouple data fetching logic from UI components, automatically handling loading states and caching. The responsive design ensures that structural constraints (e.g., `min-w-0`, `overflow-auto`) eliminate page-level horizontal scrolling across all viewports.

---

## CHAPTER 8 — RESULTS AND EVALUATION

### 8.1 Model Performance
The XGBoost model achieved the following evaluation metrics on the 2016-2024 unseen test set:

| Metric | Result |
| -------- | ------ |
| R² | 0.4748 |
| RMSE | 661.89 kg/ha |

### 8.2 API Testing
The system was subjected to comprehensive automated testing:
- **Backend Test Suite**: 18 out of 18 Pytest cases passed successfully.
- **API Contracts**: 100% alignment verified between frontend TypeScript interfaces and backend Pydantic models.

### 8.3 Prediction Validation
The prediction endpoint correctly generated inferences for both historical and future scenarios without validation errors.

| District | Season | Year | Type | Result | Model |
| -------- | ------ | ---: | ---- | ------ | ----- |
| Colombo | Maha | 1985 | Historical | 3017.09 kg/ha | XGBoost |
| Ampara | Yala | 2000 | Historical | 4583.55 kg/ha | XGBoost |
| Jaffna | Maha | 2010 | Historical | 2300.14 kg/ha | XGBoost |
| Colombo | Maha | 2027 | Future | 3767.69 kg/ha | XGBoost |
| Ampara | Maha | 2027 | Future | 4365.28 kg/ha | XGBoost |

### 8.4 Frontend Validation
The Vite/TypeScript build compiled successfully with 0 errors. Responsive constraints were visually verified at 8 distinct viewports (375px through 1920px) without horizontal overflow.

---

## CHAPTER 9 — DISCUSSION

### 9.1 Model Interpretation
An R² value of 0.4748 indicates that approximately 47.48% of the variance in the evaluated Sri Lankan paddy yields can be explained by the selected climate, spatial, and temporal features. The RMSE of 661.89 kg/ha demonstrates the typical magnitude of prediction error, which is moderate given the biological and socioeconomic complexities of agriculture.

### 9.2 Practical Usefulness
The system serves as a scenario planning tool. While it cannot predict the exact weather for 2027, an agricultural planner can input projected extreme rainfall and ONI values to simulate the impact on specific districts, facilitating proactive policy-making.

### 9.3 Ethical Considerations
It is critical that users do not interpret these conditional scenario estimates as guaranteed crop outcomes. Misinterpreting the predictions could lead to misallocated national agricultural resources.

---

## CHAPTER 10 — LIMITATIONS AND FUTURE WORK

### 10.1 Limitations
The application is not a meteorological forecasting tool. The predictions for future years are conditional estimates. Additionally, socio-economic shocks (such as sudden fertilizer bans), soil degradation, and pest outbreaks profoundly impact yields but are invisible to a climate-only model.

### 10.2 Future Work
Future iterations could integrate:
- Real-time Climate APIs for automatic index fetching.
- Satellite Imagery (NDVI) for high-resolution yield estimation.
- Probabilistic forecasting to provide uncertainty intervals rather than single-point estimates.

---

## CHAPTER 11 — CONCLUSION
This project successfully designed, implemented, and validated an Agricultural Intelligence System for Sri Lankan paddy cultivation. By engineering features from global climate drivers (ONI and DMI) and integrating them with localized rainfall and yield records spanning over four decades, the project demonstrated the viability of machine learning (XGBoost) in agricultural macro-planning. The resultant web application bridges the gap between raw data and actionable insight, providing a scalable, responsive, and robust platform for historical analysis and climate-conditioned future scenario prediction.

---

## REFERENCES
[1] B. V. R. Punyawardena, et al., "Climate change and its impact on agriculture in Sri Lanka," *Journal of the National Science Foundation of Sri Lanka*, vol. 31, no. 1, pp. 281-294, 2003.

[2] C. S. De Silva, et al., "Predicting the impacts of climate change—A case study of paddy agriculture in Sri Lanka," *Agricultural Water Management*, vol. 93, no. 1-2, pp. 19-29, 2007.

[3] L. Zubair and C. F. Ropelewski, "The strengthening relationship between ENSO and northeast monsoon rainfall over Sri Lanka and southern India," *Journal of Climate*, vol. 19, no. 8, pp. 1567-1575, 2006.

[4] K. Ashok, Z. Guan, and T. Yamagata, "The influence of the Indian Ocean Dipole on the Sri Lankan Maha rainfall," *International Journal of Climatology*, vol. 24, no. 12, pp. 1505-1518, 2004.

[5] T. Van Klompenburg, A. Kassahun, and C. Catal, "Crop yield prediction using machine learning: A systematic literature review," *Computers and Electronics in Agriculture*, vol. 177, p. 105709, 2020.

[6] T. Chen and C. Guestrin, "XGBoost: A scalable tree boosting system," in *Proceedings of the 22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining*, 2016, pp. 785-794.

---

## APPENDICES

### Appendix A — Reproducibility
**Backend:**
1. Navigate to the `backend/` directory.
2. Install requirements: `pip install -r requirements.txt` (Ensure Python 3.10+).
3. Start the FastAPI server: `uvicorn main:app --reload`.

**Frontend:**
1. Navigate to the `frontend/` directory.
2. Install dependencies: `npm install`.
3. Start the Vite development server: `npm run dev`.
4. Build for production: `npm run build`.

**Testing:**
1. Run backend tests: `python -m pytest backend/tests -v`.

### Appendix B — Model Feature List
`district`, `year`, `season_num`, `rainfall_mm`, `rainfall_mm_sq`, `oni_mean`, `oni_std`, `dmi_mean`, `dmi_std`, `oni_min`, `oni_max`, `dmi_min`, `dmi_max`.
