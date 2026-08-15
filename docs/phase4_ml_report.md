# Phase 4: Machine Learning Modeling & Paddy Yield Prediction Report

## 1. Dataset Used
- **Source:** `data/processed/paddy_climate_master.csv`
- **Rows/Cols:** 2,200 rows × 13 columns.
- **Scope:** 25 Sri Lankan districts across two seasons (Maha and Yala) for the period 1981–2024.

## 2. Missing Target Handling
There are 73 observations where the target `yield_kg_per_ha` is missing (`NaN`). These rows were strictly excluded from the supervised ML pipeline by dropping them (`dropna`) before fitting. They were **not imputed** to ensure the model was trained exclusively on historical ground truth. Their predictor features remain untouched in the original `paddy_climate_master.csv` file for potential unsupervised uses in the future.

## 3. Feature Engineering
The pipeline ingested the following feature set:
- **Numerical Features:** `year` (to capture macroscopic agricultural growth trends over time), `rainfall_mm` (aggregate seasonal rain), and climate anomaly metrics (`oni_mean`, `oni_std`, `oni_min`, `oni_max`, `dmi_mean`, `dmi_std`, `dmi_min`, `dmi_max`).
- **Non-linear Transformation:** `rainfall_mm_sq` (Rainfall squared) was added to help linear models approximate the threshold where optimal rainfall becomes destructive flooding.
- **Categorical Features:** `district` (One-Hot Encoded) to capture the massive localized variations in baseline yield. `season` was mapped to binary (`0` for Maha, `1` for Yala).
- **Scaling:** Continuous variables were normalized using `StandardScaler` to assist gradient descent and regularization.

## 4. Temporal Validation
To prevent catastrophic temporal data leakage, a chronologically aware validation strategy was implemented:
- **Training & Cross-Validation Set:** 1,686 observations from 1981 to 2015. Hyperparameter tuning utilized an expanding/chronological `TimeSeriesSplit` (5-fold) across this block. Within each fold, training observations strictly preceded validation observations. No random train/test split was used for temporal evaluation.
- **Hold-out Test Set:** 441 observations from 2016 to 2024, kept as a final chronological hold-out test set. The test set was not used for hyperparameter tuning.

## 5. Baseline
A Dummy Regressor predicting the training set's mean yield was established as the baseline.
- **Test Performance:** $R^2 = -0.3335$, $RMSE = 1054.63$ kg/ha.
The negative $R^2$ on the chronological test set indicates that simply predicting the historical (1981-2015) average is significantly inaccurate for the modern (2016-2024) period, underscoring the non-stationary, upward-trending nature of the yield data.

## 6. Candidate Models
Three non-trivial algorithms were tested:
1. **Linear Regression (Ridge):** Provides an interpretable, heavily regularized linear baseline capable of capturing the long-term trend line of `year`.
2. **Random Forest Regressor:** A bagging tree ensemble capable of capturing heavy non-linear interactions without scaling sensitivities.
3. **XGBoost Regressor:** An extreme gradient boosting tree framework designed to aggressively minimize residuals across highly dimensional or non-linear thresholds.

## 7. Hyperparameter Tuning
Tuning was performed via `RandomizedSearchCV` restricted purely to the 1981-2015 training set using `TimeSeriesSplit`. The held-out test set (2016-2024) was completely inaccessible during this process.
- **XGBoost Best Params:** `n_estimators=300`, `max_depth=5`, `learning_rate=0.05`, `subsample=0.8`.
- **Random Forest Best Params:** `n_estimators=300`, `max_depth=10`, `min_samples_split=5`.
- **Ridge Best Params:** `alpha=1.0`.

## 8. Model Comparison
Final hold-out evaluation on the strictly unseen 2016-2024 testing block:

| Model | Test $R^2$ | Test RMSE (kg/ha) | Test MAE (kg/ha) |
|---|---|---|---|
| Baseline (Mean) | -0.3335 | 1054.63 | - |
| Linear Regression (Ridge) | 0.3512 | 735.64 | ~ |
| Random Forest | 0.4613 | 670.29 | ~ |
| **XGBoost** | **0.4748** | **661.89** | **-** |

*(Detailed MAE and Cross-Validation metrics are logged in `reports/phase4/tables/model_comparison.csv`)*.

## 9. Final Model Selection
**XGBoost** was selected as the final model due to yielding the lowest Test RMSE (661.89 kg/ha) and the highest $R^2$ (0.4748). XGBoost achieved better predictive performance than the evaluated linear and Random Forest baselines. The improvement suggests that non-linear relationships and/or feature interactions may be useful for prediction, but model performance alone does not prove the existence of specific causal thresholds or interactions.

## 10. Historical Prediction Performance
The model explains approximately 47.5% of the yield variance within the unseen 2016–2024 test period using only climate macro-indicators, local rainfall, and regional categoricals. While robust for climate-based forecasting, the unexplained variance highlights the profound impact of unmeasured non-climatic confounders (fertilizer supply, crop disease, policy shifts).

## 11. District Performance
District-level performance on the 2016-2024 test set exhibited high variance.
- Regions like **Ampara** and **Batticaloa** achieved positive $R^2$ scores and relatively low errors.
- Conversely, districts like **Anuradhapura** and **Badulla** registered negative $R^2$ values during this exact time frame. The model cannot represent important socioeconomic or policy shocks (such as the 2021 agrochemical policy changes) that are absent from the predictor dataset. Such unobserved factors may contribute to large prediction errors during unusual periods.

## 12. Maha vs Yala Performance
- **Maha Season:** $RMSE = 652.18$, $R^2 = 0.455$
- **Yala Season:** $RMSE = 671.83$, $R^2 = 0.489$
Performance is remarkably stable across seasons, confirming the model successfully distinguishes the distinct climatological baselines and rainfall dependencies of both the 7-month Maha and 4-month Yala windows.

## 13. Feature Importance
A SHAP (SHapley Additive exPlanations) analysis (`reports/phase4/figures/shap_summary.png`) was executed to peer inside the XGBoost model.
- **Top Predictor (`year`):** Exhibited overwhelmingly the most SHAP value magnitude, highlighting its strong association with model output (likely capturing macroeconomic technological growth over time).
- **`district` (Categorical):** Showed strong predictive importance in modulating baseline predictions.
- **`rainfall_mm`:** Exhibited non-linear predictive associations in the partial SHAP dependencies.
- **`dmi_mean` / `oni_mean`:** DMI-related features showed stronger predictive contribution in the fitted model than ONI, aligning with Phase 3 correlation findings.

## 14. Limitations
- **Confounding Variables:** Sri Lankan agriculture faced a massive disruption in 2021/2022 due to agrochemical policy changes. The ML model predicts climate-expected yield and will systematically fail to predict policy-induced crop failures, explaining the poor test performance in certain districts.
- **Causality:** Feature importance (SHAP) measures predictive utility, not biological causation.

## 15. Future Prediction Architecture
The saved XGBoost pipeline (`models/best_yield_model.pkl`) is decoupled from the master CSV file. 
- **Readiness:** The saved pipeline can accept appropriately structured future predictor inputs. However, future prediction requires future rainfall, ONI, and DMI values, which must come from external forecasts, scenarios, or user-provided values. Prediction quality will inherently depend on the quality and temporal consistency of those future inputs, as the model does NOT independently forecast future climate variables.

## 16. Reproducibility
- The entire modeling pipeline is documented and contained within a single executable script: `src/ml/train_evaluate.py`.
- Random seeds (`np.random.seed(42)` and `random_state=42`) were fixed across `TimeSeriesSplit`, `RandomizedSearchCV`, and estimator definitions to guarantee reproducible output metrics upon re-execution.
