# Phase 4: Machine Learning & Paddy Yield Prediction Implementation Plan

## 1. Phase 4 Objective
Design and implement a rigorous, reproducible, and time-aware Machine Learning pipeline to predict Sri Lankan district-level paddy yield (Maha and Yala seasons) using historical yield data, localized rainfall, and large-scale climate indices (ONI, DMI).

## 2. Current Dataset State
- **File:** `data/processed/paddy_climate_master.csv`
- **Shape:** 2,200 rows × 13 columns
- **Coverage:** 25 administrative districts, 44 years (1981–2024), 2 seasons (Maha and Yala).
- **Grain:** One row equals one District + Year + Season combination.
- **Missing Data:** 73 valid missing target (`yield_kg_per_ha`) values.

## 3. Feature Strategy
Based on Phase 3 EDA findings:
- **`district`:** Highly predictive of baseline yield due to massive geographical and irrigation disparities. Must be preserved and encoded.
- **`year`:** Crucial for capturing the macroeconomic and technological upward trend in baseline yield (non-stationary baseline).
- **`season`:** Necessary to distinguish between the 7-month Maha climate window and the 4-month Yala climate window.
- **`rainfall_mm`:** Shows a strong negative monotonic correlation globally, suggesting extreme rainfall suppresses yield.
- **Climate Indices (ONI/DMI):** `dmi_mean` demonstrated stronger global correlations than `oni_mean`, though both will be retained. Min/Max/Std features will be used to capture intra-seasonal climate volatility.

## 4. Missing-Target Strategy
There are 73 records where `yield_kg_per_ha` is `NaN`.
- **Handling:** These rows will be strictly **dropped** from all supervised model training, validation, and testing phases.
- **No Imputation:** The target values will **not** be imputed to avoid introducing synthetic bias into the agricultural ground truth.
- **Retention:** Their predictor variables will remain in the master dataset for exploratory purposes or unsupervised analyses, but the ML pipeline will filter them out (`dropna(subset=['yield_kg_per_ha'])`) prior to training. This decision will be documented in the experiment logs.

## 5. Feature Engineering Plan
- **Categorical Encoding:** `district` will be Target Encoded or One-Hot Encoded. `season` will be binary encoded (Maha=0, Yala=1).
- **Non-Linear Transformations:** Because EDA identified that extreme rainfall can suppress yield, a polynomial feature for rainfall (e.g., `rainfall_mm^2`) will be tested to allow linear models to capture the optimal-vs-destructive rainfall threshold.
- **Scaling:** Continuous climate and rainfall features will be standardized using `StandardScaler` to assist gradient-based and linear models.

## 6. Temporal Validation Strategy
Because this is a temporal agricultural dataset, a random train/test split would cause catastrophic temporal leakage (predicting 1995 using patterns learned from 2010).
- **Method:** **Expanding-Window TimeSeriesSplit** (or Chronological hold-out).
- **Strategy:** Models will be trained on past data (e.g., 1981–2010) to predict the immediate future (e.g., 2011–2015), sequentially rolling forward.
- **Final Test Set:** The last chronologically available years (e.g., 2020–2024) will be completely held out for final evaluation.

## 7. Candidate Models
1. **Mean/Median Baseline:** Predicts the historical average yield for a given district/season. Provides a naive performance floor.
2. **Linear Regression (Ridge/Lasso):** Provides a highly interpretable, linear baseline that naturally handles the long-term temporal trend (`year`).
3. **Random Forest Regressor:** A robust ensemble method that naturally handles non-linear relationships (like rainfall thresholds) and complex interactions between district and climate without requiring extensive scaling.
4. **XGBoost Regressor:** A powerful gradient boosting framework expected to achieve the highest accuracy by sequentially minimizing residual errors in climate-yield relationships.

## 8. Hyperparameter Tuning Strategy
- **Method:** `RandomizedSearchCV` or `GridSearchCV`.
- **Leakage Prevention:** The cross-validator passed to the search will strictly be a `TimeSeriesSplit` object. This ensures that hyperparameter selection is based solely on predicting the chronological "future" of the given training fold, strictly preventing temporal data leakage.

## 9. Evaluation Metrics
Models will be evaluated using:
- **MAE (Mean Absolute Error):** Highly interpretable; tells us the average yield error in kg/ha.
- **RMSE (Root Mean Squared Error):** Penalizes large errors heavily (e.g., failing to predict a massive crop failure).
- **R² (Coefficient of Determination):** Measures the proportion of variance explained by the model.

Results will be aggregated globally, and also stratified by:
- Season (Maha vs Yala performance).
- District (Identifying regions where the model struggles).

## 10. Explainability Strategy
- **SHAP (SHapley Additive exPlanations):** Will be applied to the best-performing tree-based model (e.g., XGBoost) to extract global feature importance and generate partial dependence plots. 
- This will allow us to transparently explain *how* the model uses rainfall and DMI to influence predictions for specific districts, without improperly claiming causation.

## 11. Historical Prediction Architecture
- **Concept:** Predicting yield for past years where climate predictors are already recorded and finalized.
- **Workflow:** The model accepts `[district, year, season, rainfall, oni_features, dmi_features]` directly from the historical database and outputs the expected yield, which is then compared against the actual historical yield for evaluation.

## 12. Future Prediction Architecture
- **Concept:** Predicting yield for a future year (e.g., 2025 or 2026) where actual climate/rainfall aggregates do not yet exist.
- **Workflow:** The pipeline will be explicitly decoupled from the master dataset. To predict the future, the architecture will require the user or an external API to supply forecasted climate inputs (e.g., NOAA ENSO forecasts).
- **Communication:** The system will flag these outputs as "Forecast-Dependent Predictions," accompanied by confidence intervals if mathematically supportable.

## 13. Model Persistence Strategy
- Final trained pipelines (including encoders, scalers, and the estimator) will be serialized using `joblib`.
- Models will be saved to `models/` with versioned timestamps (e.g., `models/xgboost_yield_v1.pkl`).

## 14. Experiment/Reproducibility Strategy
- All training runs will be executed via a reproducible Python script (`src/models/train.py`).
- Hyperparameters, random seeds, and evaluation metrics will be logged to a JSON-based tracking file (or MLflow if integrated) in `reports/phase4/experiment_logs.json`.

## 15. Eventual API Architecture
- **Framework:** FastAPI (to be implemented in a future phase).
- **Endpoints:**
  - `POST /predict/historical`: Accepts historical keys, retrieves database features, returns historical prediction vs actual.
  - `POST /predict/future`: Accepts user-provided JSON payloads of expected climate forecasts and returns the modeled yield prediction.

## 16. Eventual AI-Agent Architecture
- The future AI agent will be designed using a Retrieval-Augmented Generation (RAG) or Tool-Calling architecture.
- **Tools:** The agent will be provided tools to query the EDA reports (`phase3_eda_bi.md`) for historical trends, and to call the prediction API endpoints to answer "What-If" user scenarios dynamically.

## 17. Expected Outputs/Files
- `src/features/build_features.py`
- `src/models/train.py`
- `src/models/evaluate.py`
- `models/*.pkl`
- `reports/phase4/model_comparison.csv`
- `reports/phase4/figures/shap_summary.png`

## 18. Verification Strategy
- **Unit Tests:** Programmatic assertions to guarantee that the 73 missing target rows were successfully dropped before `fit()`.
- **Leakage Check:** Assertions ensuring that the training set's maximum year is always strictly less than the validation/test set's minimum year.

## 19. Research Risks and Limitations
- **Macro vs Micro:** Climate indices (ONI/DMI) are massive macro-scale oceanic measurements, whereas paddy yield is highly localized.
- **Confounding Variables:** Fertilizer availability, government subsidies, and civil conflicts drastically impact yield but are unobserved in this climate dataset. Model errors must be interpreted through this lens.

## 20. Recommended Implementation Order
1. Develop `build_features.py` to handle encoding, scaling, and target-dropping.
2. Develop `train.py` implementing the `TimeSeriesSplit` cross-validation.
3. Train Baseline, Linear, Random Forest, and XGBoost models.
4. Develop `evaluate.py` to calculate metrics and extract SHAP explainability plots.
5. Save final serialized models and document performance.

---
**READY FOR PHASE 4 IMPLEMENTATION**
