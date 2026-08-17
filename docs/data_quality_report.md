# Data Quality Report

## 1. Dataset Overview
- **Rows**: 2200
- **Columns**: 15
- **Duplicate Records**: 0
- **Unique Districts**: 25
- **Unique Seasons**: 2
- **Year Range**: 1981 - 2024
- **Is District-Year-Season combination unique?**: Yes

## 2. Column Statistics
| Column | Type | Missing | Missing % | Zeros | Negatives | IQR Outliers |
|---|---|---|---|---|---|---|
| district | object | 0 | 0.00% | N/A | N/A | N/A |
| year | int64 | 0 | 0.00% | 0 | 0 | 0 |
| season | object | 0 | 0.00% | N/A | N/A | N/A |
| yield_kg_per_ha | float64 | 73 | 3.32% | 21 | 0 | 29 |
| rainfall_mm | float64 | 0 | 0.00% | 0 | 0 | 6 |
| oni_mean | float64 | 0 | 0.00% | 0 | 1150 | 25 |
| oni_std | float64 | 0 | 0.00% | 0 | 0 | 50 |
| oni_min | float64 | 0 | 0.00% | 0 | 1400 | 0 |
| oni_max | float64 | 0 | 0.00% | 0 | 900 | 75 |
| dmi_mean | float64 | 0 | 0.00% | 0 | 1275 | 25 |
| dmi_std | float64 | 0 | 0.00% | 0 | 0 | 150 |
| dmi_min | float64 | 0 | 0.00% | 0 | 1775 | 0 |
| dmi_max | float64 | 0 | 0.00% | 0 | 625 | 25 |
| season_num | int64 | 0 | 0.00% | 1100 | 0 | 0 |
| rainfall_mm_sq | float64 | 0 | 0.00% | 0 | 0 | 55 |

## 3. Findings
- **Data Leakage Check**: All features (climate variables, district, season, year) represent conditions *during* or *before* the growing season. The target `yield_kg_per_ha` is the only post-harvest outcome variable. There are no clear leakage vectors in the feature set.
- **Zeros and Negatives**: Negatives in ONI and DMI represent valid climatic phenomena (La Niña, negative Indian Ocean Dipole).
- **Outliers**: Outliers in rainfall are expected due to monsoonal variations and should generally be retained or robustly scaled rather than removed, as extreme weather heavily impacts yield.
