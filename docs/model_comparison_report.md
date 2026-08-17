# Model Comparison Report

## 1. Methodology
- **Training Set**: 1981–2015
- **Test Set**: 2016–2024
- **Cross-Validation**: `TimeSeriesSplit` (n_splits=5) on Training Set only.
- **Preprocessing**: `StandardScaler` and `OneHotEncoder` fitted exclusively on the CV train folds to strictly prevent data leakage.
- **Model Selection**: Ranked by Mean CV RMSE.

## 2. Model Comparison Metrics
| Model | CV RMSE Mean | CV RMSE Std | CV MAE | CV R² | Test R² | Test RMSE | Test MAE | Test MAPE (%) |
|---|---|---|---|---|---|---|---|---|
| Extra Trees | 644.98 | 99.03 | 442.90 | 0.3013 | 0.4809 | 658.01 | 506.47 | 13.94 |
| CatBoost | 645.13 | 83.14 | 453.63 | 0.2974 | 0.4903 | 652.05 | 512.70 | 14.10 |
| Gradient Boosting | 649.87 | 93.69 | 456.77 | 0.2904 | 0.4729 | 663.04 | 524.41 | 14.48 |
| Ridge Regression | 656.97 | 62.27 | 477.68 | 0.2622 | 0.3512 | 735.64 | 582.67 | 16.82 |
| Random Forest | 671.60 | 128.30 | 471.39 | 0.2433 | 0.4613 | 670.29 | 521.25 | 14.43 |
| XGBoost | 682.80 | 116.63 | 472.58 | 0.2244 | 0.4748 | 661.89 | 515.54 | 14.10 |
| Linear Regression | 702.60 | 125.25 | 538.53 | 0.1572 | 0.3524 | 734.93 | 581.33 | 16.76 |

![CV RMSE with Std](file:///c:/SriLanka-Paddy-Climate-Intelligence/docs/figures/model_comparison/cv_rmse_with_std.png)

![Test MAPE Comparison](file:///c:/SriLanka-Paddy-Climate-Intelligence/docs/figures/model_comparison/mape_comparison.png)

## 3. Statistical Comparison
Since there are two leading candidates competing against the production model (XGBoost), we applied a Bonferroni correction to the significance threshold: $\alpha = 0.05 / 2 = 0.025$. 

We conducted a paired Wilcoxon signed-rank test comparing the absolute prediction errors on the 2016–2024 unseen test set.

### Extra Trees vs XGBoost
- **Wilcoxon Statistic**: 46338.0
- **P-Value**: 0.3716
- **Median Absolute Error Difference**: -19.01 kg/ha
- **Mean Absolute Error Difference**: -9.07 kg/ha
- **Conclusion**: The Wilcoxon signed-rank test found insufficient evidence of a statistically significant difference between Extra Trees and XGBoost prediction errors (p = 0.3716, α = 0.05).

### CatBoost vs XGBoost
- **Wilcoxon Statistic**: 48435.0
- **P-Value**: 0.9121
- **Median Absolute Error Difference**: -3.02 kg/ha
- **Mean Absolute Error Difference**: -2.39 kg/ha
- **Conclusion**: The paired Wilcoxon signed-rank test comparing CatBoost and XGBoost absolute prediction errors on the 2016–2024 unseen test set produced $p = 0.9121$. Since $p > 0.025$, the test did not identify a statistically significant difference between these two models.
## 4. Final Conclusion & Engineering Decision
The results demonstrate the trade-off between strict statistical improvement and engineering pragmatism. While the newly evaluated candidate models might present a slight edge in mathematical metrics, the difference is negligible practically and statistically.
Replacing the production model (`models/best_yield_model.pkl`) is unjustified because XGBoost's performance remains highly robust, competitive, and deeply integrated into the current pipeline.
