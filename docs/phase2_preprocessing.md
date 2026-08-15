# Phase 2 Preprocessing Documentation

## 1. Objective
This document outlines the data preprocessing pipeline implemented in Phase 2. The pipeline reads the raw datasets, standardizes their structure, handles missing/placeholder values, creates seasonally-aggregated climate features, and produces a final integrated dataset ready for historical analysis and modeling.

---

## 2. Temporal Mapping and Season Alignments

### Project Temporal Convention

To align different data sources, we follow a strict project-level temporal mapping convention:

**MAHA Season:**
- **Yield Label (Raw):** e.g., `1981/1982` (representing sowing in late 1981 and harvesting in early 1982).
- **Project Year Key:** `1981` (Mapped consistently to the first year of the split).
- **CHIRPS Rainfall Key:** `1981`
- **Climate Window:** September `1981` through March `1982` (7 months spanning two calendar years).

**YALA Season:**
- **Yield Label (Raw):** `1981`
- **Project Year Key:** `1981`
- **CHIRPS Rainfall Key:** `1981`
- **Climate Window:** May `1981` through August `1981` (4 months within the same calendar year).

*Note: This convention establishes our feature-to-target alignment. It does not imply that the CHIRPS dataset independently guarantees these exact monthly bounds; rather, it represents the project's standard agricultural alignment logic.*

---

## 3. Data Transformations & Cleaning

### Yield Data (Maha & Yala)
- **Reshaping:** The raw wide-format Excel files (containing 190 cross-tabulated columns) were unpivoted into a tidy, long format.
- **Water Regimes Maintained:** The `Major`, `Minor`, `Rainfed`, and `Total` sub-columns were preserved as values in a new `water_regime` column.
- **Missing Values:** Cells marked with a hyphen (`-`) were replaced with standard `NaN` values.
- **District Cleaning:** National totals (`Sri Lanka`) and non-district irrigation regions (`Mahaweli 'H'`, `Mahaweli  'H'`, `Udawalawe`) were removed from the dataset to restrict the focus to the 25 administrative districts.
- **District Mapping:** District names were aligned to match the CHIRPS spelling:
  - `Mullativu` → `Mullattivu`
  - `Monaragala` → `Moneragala`
  - `Killinochchi` → `Kilinochchi`

### Rainfall Data (CHIRPS)
- **Standardization:** Column names were stripped of whitespace and converted to lower `snake_case`. District and Season names were formatted with title case.

### Climate Indices (ONI & DMI)
- **Placeholder Handling:** Future placeholder values (`-9999`, `-9999.0`, `-99.9`) spanning mid-2026 to end-2026 were replaced with `NaN`.
- **Date Parsing:** The `date` column was parsed into explicit `year` and `month` columns.
- **Seasonal Aggregation:** 
  - Using the Project Temporal Convention defined above, monthly `ONI` and `DMI` values were grouped into `Maha` and `Yala` periods.
  - The following aggregated features were created for both indices: `_mean`, `_std`, `_min`, `_max`.

---

## 4. Final Validation Report

All cleaned data is stored inside `data/processed/`. The validation checks passed successfully.

### Dataset Dimensions & Quality Checks

| Dataset | Rows | Columns | Year Range | District Count | Missing Values (Target/Index) | Duplicates |
|---------|------|---------|------------|----------------|-------------------------------|------------|
| `paddy_yield_maha_clean.csv` | 4,700 | 5 | 1978 – 2024 | 25 | Yes (Historical `-`s) | 0 |
| `paddy_yield_yala_clean.csv` | 4,700 | 5 | 1979 – 2025 | 25 | Yes (Historical `-`s) | 0 |
| `rainfall_maha_clean.csv` | 1,100 | 4 | 1981 – 2024 | 25 | 0 | 0 |
| `rainfall_yala_clean.csv` | 1,100 | 4 | 1981 – 2024 | 25 | 0 | 0 |
| `oni_clean.csv` | 924 | 4 | 1950 – 2026 | N/A | 6 (Converted placeholders) | 0 |
| `dmi_clean.csv` | 1,884 | 4 | 1870 – 2026 | N/A | 7 (Converted placeholders) | 0 |
| `seasonal_climate_features.csv` | 313 | 10 | 1870 – 2025 | N/A | 0 (Within fully observed years) | 0 |

### Final Integrated Master Dataset
`paddy_climate_master.csv`

The master dataset joins the `Total` yield regime with Rainfall and Climate features. It is strictly bounded by the CHIRPS limitation (1981–2024).

- **Rows:** 2,200 (25 Districts × 44 Years × 2 Seasons)
- **Columns:** 13
- **Year Range:** 1981 – 2024
- **District Mismatches:** None. All 25 districts mapped perfectly.
- **Missing Yield Values:** 73 valid missing records (where historical yield was not reported).
- **Duplicate District-Year-Season Keys:** 0
- **Validation Status:** **PASSED**

## 5. Unresolved Issues / Limitations
- **Historical Missing Yield Data:** There are 73 instances where total paddy yield was not historically documented or available for specific districts. These were preserved as `NaN` and will need to be carefully handled (e.g., dropped or imputed) during Phase 3 modeling. 
- **Water Regimes in Master:** The integrated dataset only includes the `Total` yield. The individual `Major`, `Minor`, and `Rainfed` values are fully preserved in `paddy_yield_maha_clean.csv` and `paddy_yield_yala_clean.csv` for potential separate modeling later.
