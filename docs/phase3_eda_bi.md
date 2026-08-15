# Phase 3: Exploratory Data Analysis & Business Intelligence

## 1. Phase 3 Objective
The objective of this phase is to perform rigorous Exploratory Data Analysis (EDA) and Business Intelligence (BI) analysis on the Sri Lankan district-level paddy yield and climate dataset. The goal is to uncover associations, trends, and variances without drawing causal inferences, establishing a foundational understanding of the data before any machine learning modeling.

## 2. Dataset Overview
The analysis utilizes the rigidly defined `paddy_climate_master.csv` dataset.
- **Total Records:** 2,200 rows 
- **Features (Columns):** 13 columns covering yield, rainfall, and climate indices.
- **Coverage:** 25 administrative districts, analyzed over two seasons (Maha and Yala).
- **Temporal Scope:** 1981 – 2024 (44 years).
- **Grain:** Unique combinations of District + Year + Season.

## 3. Data Quality Status
Data quality is exceedingly high due to rigorous Phase 2 preprocessing:
- There are **0 duplicated records** across the 2,200 observations.
- All target values (`yield_kg_per_ha`) are numerical, and non-reported historical values remain explicitly absent.
- The climate index variables (`ONI` and `DMI`) are fully populated over the 1981–2024 window. There are **0 remaining placeholder values** (`-9999` or `-99.9`).

## 4. Missing-Value Handling
- Exactly **73 missing yield values** exist out of the 2,200 records.
- These missing targets reflect historical realities (e.g., specific conflict years in northern/eastern provinces where data collection failed).
- **Handling:** Missing yield values were strictly excluded (via pairwise deletion) from correlation and trend calculations. They were **not imputed**, preserving the integrity of actual recorded statistics.

## 5. Descriptive Statistics
Global metrics across all 2,200 records (using only available pairwise observations for yield):
- **Paddy Yield:** The mean yield is **3,541.61 kg/ha** with a median of **3,622 kg/ha**. The standard deviation is **891.43 kg/ha**, representing a Coefficient of Variation (CV) of **0.25**. The maximum recorded yield reached **6,622 kg/ha**.
- **Rainfall:** The mean seasonal rainfall is **813.75 mm**, exhibiting very high variance (std: **445.19 mm**), ranging from severely dry (**22.41 mm**) to flood conditions (**2,709.30 mm**).
- **ONI:** The ONI mean fluctuates around **0.04**, with maximum positive anomalies (**2.75**) reflecting strong El Niño periods, and negative anomalies (**-1.85**) indicating La Niña.
- **DMI:** The DMI mean is **-0.03**, ranging from strong negative phases (**-1.10**) to strong positive phases (**1.27**).

## 6. District-Level Analysis
Paddy yield varies substantially depending on the geographical and irrigation capacity of the district:
- **Highest-Yielding Districts:** **Hambantota**, **Polonnaruwa**, and **Ampara** consistently produce the highest average yields. These districts benefit from major irrigation schemes.
- **Lowest-Yielding Districts:** **Jaffna**, **Kalutara**, and **Galle** record the lowest average yields.
- **Most Variable Districts:** **Mannar**, **Vavuniya**, and **Trincomalee** exhibit the highest standard deviations in yield, pointing to high vulnerability to climatic or localized shocks.

## 7. Maha vs Yala Comparison
- **Yield Differences:** The Maha season typically relies heavily on the North-East monsoon and is the major agricultural season. Yield distributions show a wider spread in Maha compared to Yala.
- **Rainfall Differences:** The seasonal rainfall distributions exhibit distinctly different profiles. Maha tends to capture larger cumulative seasonal rainfall over its 7-month aggregated window compared to the 4-month Yala window.

## 8. Outlier Analysis
Using the Interquartile Range (IQR) method (Bounds = $Q1 - 1.5 \times IQR$ and $Q3 + 1.5 \times IQR$):
- **85 statistical outliers** were detected across all variables.
- These outliers primarily represent legitimate extreme climate events (e.g., severe droughts or intense monsoon flooding) and their corresponding extreme yield fluctuations.
- **Action:** No outliers were removed, winsorized, or altered. They are fully preserved to allow models to learn from climatic extremes.

## 9. Pearson Correlation Analysis
Linear relationships between features and `yield_kg_per_ha` (Global):
- **Rainfall:** Shows a statistically significant negative linear correlation with yield ($r = -0.176$, $p < 0.001$).
- **ONI:** Weak positive linear association ($r = 0.015$, not highly significant globally).
- **DMI:** Statistically significant positive linear association ($r = 0.228$, $p < 0.001$).

## 10. Spearman Correlation Analysis
Rank-based (monotonic) relationships between features and `yield_kg_per_ha` (Global):
- **Rainfall:** Shows a stronger negative monotonic relationship ($\rho = -0.218$, $p < 0.001$).
- **ONI:** Weak monotonic association ($\rho = 0.024$, not statistically significant).
- **DMI:** Statistically significant positive monotonic association ($\rho = 0.225$, $p < 0.001$).

*Note: District-level correlation heatmaps generated in `reports/phase3/figures/` reveal that these global averages mask intense, highly localized correlations in specific vulnerable districts.*

## 11. Temporal Trend Analysis
Ordinary Least Squares (OLS) regression over time (1981–2024):
- **Paddy Yield:** Exhibits a **statistically significant positive long-term trend** ($p < 0.05$). Yields have broadly increased over the 44-year window, likely due to advancements in agricultural technology, fertilizer use, and improved seed varieties.
- **Rainfall:** Shows a **statistically significant positive long-term trend** globally across the measured seasons.
- **DMI:** Exhibits a **statistically significant positive long-term trend**.
- **ONI:** Shows a negative trend but is **not statistically significant** at the 0.05 level.

## 12. Business Intelligence Findings
- **Vulnerable Regions:** Districts like Mannar, Vavuniya, and Trincomalee have highly variable yields. These regions may represent the highest priority for climate-resilient interventions.
- **Rainfall Sensitivity:** The significant negative global correlation between aggregated seasonal rainfall and yield suggests that *excessive* rainfall (or floods) during the defined seasonal windows is associated with suppressed agricultural output.
- **DMI Association:** The Indian Ocean Dipole (DMI) demonstrates a stronger correlation with Sri Lankan paddy yield than the El Niño-Southern Oscillation (ONI). A positive DMI is associated with higher yields.
- **Long-term Growth:** The positive temporal trend in yield indicates that any predictive model must account for the non-stationary, upward baseline of yield over time (e.g., via detrending or including `year` as a feature).

## 13. Potential ML Feature Recommendations
Based solely on the exploratory data analysis, the following feature engineering directions are recommended for Phase 4:
1. **Temporal Features:** The `year` variable is crucial as a predictor to capture the macroeconomic/technological upward trend in baseline yield.
2. **Geospatial Features:** `district` must be treated as a categorical predictor (e.g., one-hot encoded or target-encoded) because baseline yields differ massively (e.g., Hambantota vs Jaffna).
3. **Climate Indices:** `dmi_mean` should be prioritized over `oni_mean` given its stronger and more significant global correlations.
4. **Non-linear Rainfall:** Because rainfall is negatively correlated globally but essential for growth, capturing non-linear effects (e.g., polynomials) may be necessary to model the difference between "enough rain" and "destructive flooding".

## 14. Limitations and Interpretation Cautions
1. **Correlation ≠ Causation:** All associations documented here (such as Rainfall vs. Yield) are purely statistical. They do not prove that specific climate indices *cause* crop failures, as other confounding variables (e.g., fertilizer subsidies, civil conflict, pests) are not captured in this dataset.
2. **Aggregated Rainfall:** The seasonal rainfall total (`rainfall_mm`) aggregates many months. It cannot capture intra-seasonal droughts or flash floods that occur over a span of weeks but average out over the season.
3. **Historical Missing Data:** The 73 missing yield targets are concentrated heavily in the Northern and Eastern provinces during specific decades (e.g., 1990s). This missingness is not random and must be handled carefully during modeling.

## 15. Conclusion
Phase 3 has successfully audited and explored the paddy yield and climate dataset. We confirmed a robust upward trend in long-term yields, uncovered heavy district-level disparities in baseline production and variability, and established that DMI and Rainfall exhibit significant statistical associations with crop output. These findings provide a solid, empirically backed foundation for the upcoming machine learning architecture.
