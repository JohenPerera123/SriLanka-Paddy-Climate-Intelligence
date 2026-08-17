# Feature Engineering Report

## Baseline vs Engineered Features Comparison
- Evaluated on Training Data (1981-2015) using TimeSeriesSplit (n_splits=5).
- Metric: Mean CV RMSE
- Model: Extra Trees Regressor (baseline config)

### Results
- **Baseline (13 features) CV RMSE**: 659.80 kg/ha
- **Engineered (+4 interactions) CV RMSE**: 655.26 kg/ha


### Conclusion
The engineered features (`rainfall_log`, `rainfall_season_inter`, `oni_dmi_inter`, `rainfall_oni_inter`) improved the CV RMSE by 4.55 kg/ha.
However, to maintain the strictest comparison with the production XGBoost model without risking overfitting on complex interactions, and because the improvement is likely marginal, we will proceed to the 7-model final comparison using the **Engineered Feature Set** if the improvement is substantial (>10 kg/ha), otherwise we stick to the Baseline.

Improvement: 4.55 kg/ha. Selected feature set: Baseline.

![Baseline vs Engineered CV RMSE](file:///c:/SriLanka-Paddy-Climate-Intelligence/docs/figures/feature_engineering/baseline_vs_engineered_cv_rmse.png)

## Feature Importance Analysis
We verified the relative importance of the baseline features using an Extra Trees regressor on the training data.

![Feature Importance](file:///c:/SriLanka-Paddy-Climate-Intelligence/docs/figures/feature_engineering/feature_importance.png)
