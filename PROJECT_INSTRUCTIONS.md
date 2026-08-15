# Sri Lankan Paddy Yield Prediction — Master Project Instructions

## Project Title
**Sri Lankan Paddy Yield Prediction Using Climate Variability and Large-Scale Climate Indices**

## 1. Project Vision

Build a complete, research-oriented Data Science platform for **Sri Lankan paddy yield prediction** using historical paddy yield, district-level rainfall, and large-scale climate indices.

The final system should combine:

- Historical Maha and Yala paddy yield
- District-level CHIRPS rainfall
- ONI / ENSO
- DMI / Indian Ocean Dipole
- Statistical analysis
- Machine Learning
- Business Intelligence dashboards
- A modern web application
- A project-grounded AI assistant

The final product should be more than an ML notebook. It should be a complete **Paddy Climate Intelligence and Yield Prediction Platform**.

---

# 2. Current Datasets

The following datasets are currently available.

### Paddy Yield — Maha
`Average_Yeild-Maha_Season-1979-2025.xlsx`

Historical Maha-season paddy yield, currently known to cover 1979–2025.

### Paddy Yield — Yala
`Average_Yeild-Yala_Season-1979-2025.xlsx`

Historical Yala-season paddy yield, currently known to cover 1979–2025.

### CHIRPS — Maha
`Sri_Lanka_District_Maha_CHIRPS_1981_2024.csv`

Known structure:

```text
Year
Season
District
Rainfall_mm
```

Known:
- 25 districts
- 44 years
- 1981–2024
- 1100 records

### CHIRPS — Yala
`Sri_Lanka_District_Yala_CHIRPS_1981_2024.csv`

Expected to contain the equivalent district-season rainfall structure. Inspect before assuming anything.

### Original CHIRPS Raster
`chirps-v2.0.1981-2024.44yrs.tif`

Original spatial rainfall source. Keep for provenance and possible spatial analysis.

### ONI
`oni.csv`

NOAA/CPC Oceanic Niño Index monthly data.

Known:
- historical monthly series from 1950
- valid supplied values through June 2026
- unavailable values represented by `-9999`

Important:

```text
-9999 = missing value
```

It must become `NaN`, never a real ONI value.

### DMI
NOAA PSL / HadISST1.1 Dipole Mode Index monthly data.

Known:
- historical series begins in 1870
- supplied valid values through approximately May 2026
- unavailable values represented by `-9999`

Again:

```text
-9999 = missing value
```

---

# 3. Critical Data-Coverage Rule

Yield data currently extends to 2025, while CHIRPS district rainfall currently ends in 2024.

Therefore:

```text
2025 yield = available
2025 district rainfall = currently unavailable
```

Never fabricate 2025 rainfall.

For climate-based modeling, the common usable period will likely be:

```text
1981–2024
```

but this must be confirmed after the audit.

2025 yield can remain available for historical reporting and future extension.

---

# 4. Non-Negotiable Rules

1. Never invent data.
2. Never overwrite raw datasets.
3. Inspect datasets before transformation.
4. Document every transformation.
5. Convert `-9999` climate-index values to missing values.
6. Prevent data leakage.
7. Respect chronological/time-series structure.
8. Do not use random train/test splitting as the primary temporal evaluation.
9. Do not claim correlation proves causation.
10. Keep API keys and credentials in `.env`.
11. Use reproducible code instead of manually edited datasets.
12. Do not build the full UI before the data pipeline is verified.
13. Do not let the AI assistant invent project-specific statistics.
14. Historical observations, model predictions, and future scenarios must be clearly distinguished.

---

# 5. Recommended Repository Structure

```text
sri-lankan-paddy-yield-prediction/
│
├── README.md
├── PROJECT_INSTRUCTIONS.md
├── DATA_DICTIONARY.md
├── METHODOLOGY.md
├── .gitignore
├── .env.example
├── requirements.txt
│
├── data/
│   ├── raw/
│   ├── interim/
│   └── processed/
│
├── notebooks/
│   ├── 01_data_audit.ipynb
│   ├── 02_data_cleaning.ipynb
│   ├── 03_data_integration.ipynb
│   ├── 04_eda.ipynb
│   ├── 05_feature_engineering.ipynb
│   ├── 06_model_training.ipynb
│   └── 07_model_evaluation.ipynb
│
├── src/
│   ├── data/
│   │   ├── load_data.py
│   │   ├── validate_data.py
│   │   ├── clean_data.py
│   │   └── integrate_data.py
│   ├── features/
│   │   └── feature_engineering.py
│   ├── analysis/
│   │   ├── statistics.py
│   │   └── climate_analysis.py
│   ├── models/
│   │   ├── train.py
│   │   ├── evaluate.py
│   │   └── predict.py
│   └── utils/
│       └── config.py
│
├── models/
├── reports/
│   ├── figures/
│   └── tables/
│
├── backend/
├── frontend/
└── tests/
```

Antigravity may improve this structure if technically justified, but raw data, processing, modeling, backend, frontend, and tests must remain logically separated.

---

# 6. PHASE 1 — Dataset Audit

This is the first implementation task.

Do NOT start ML yet.

Inspect every dataset and report:

- filename
- sheet names
- row count
- column count
- exact column names
- data types
- missing values
- duplicate records
- minimum year
- maximum year
- unique districts
- unique seasons
- units
- numeric ranges

For the two Excel files, inspect every relevant sheet and determine exactly how yield is represented.

Do not guess:
- yield unit
- district level
- whether values are averages
- whether any rows represent national totals

Create:

```text
notebooks/01_data_audit.ipynb
```

and reusable validation code.

---

# 7. PHASE 2 — Data Standardization

Standardize column names to snake_case.

Examples:

```text
Year → year
District → district
Season → season
Rainfall_mm → rainfall_mm
Date → date
ONI → oni
DMI → dmi
```

Standardize season labels to:

```text
Maha
Yala
```

Normalize district names only after verifying that different spellings refer to the same district.

Document all mappings.

---

# 8. PHASE 3 — Clean ONI and DMI

Parse:

```text
date → datetime
```

Create:

```text
year
month
```

Convert:

```text
-9999 → NaN
```

Do not automatically interpolate missing climate-index observations.

Investigate scientifically justified seasonal summaries such as:

```text
oni_season_mean
oni_season_max
oni_season_min
oni_std
dmi_season_mean
dmi_season_max
dmi_season_min
dmi_std
```

The actual features must be selected after understanding the agricultural season and prediction-time availability.

---

# 9. PHASE 4 — Integrate Yield and Rainfall

The primary join key should conceptually be:

```text
year + district + season
```

The resulting table should resemble:

```text
year
district
season
yield
rainfall_mm
```

Validate:

- records before merge
- records after merge
- unmatched yield records
- unmatched rainfall records
- duplicate keys
- missing yield
- missing rainfall

Do not silently discard unmatched observations.

---

# 10. PHASE 5 — Add Climate Indices

ONI and DMI are large-scale climate indices, not district-specific.

For a given year/season, the same climate-index feature can therefore be associated with all district records for that season.

This repetition is expected.

The system must document that ONI and DMI are global/regional climate indicators rather than district measurements.

---

# 11. PHASE 6 — Climate Feature Engineering

Do not choose arbitrary months.

Define and document the seasonal climate windows for:

```text
Maha
Yala
```

Then create meaningful seasonal climate features.

Potential rainfall features:

```text
seasonal_rainfall
rainfall_anomaly
rainfall_std
rainfall_cv
```

Potential ONI features:

```text
oni_mean
oni_max
oni_min
oni_positive_months
oni_negative_months
```

Potential DMI features:

```text
dmi_mean
dmi_max
dmi_min
dmi_positive_months
dmi_negative_months
```

Potential lag features:

```text
previous_year_rainfall
previous_year_oni
previous_year_dmi
```

Only include features that would genuinely be available at the prediction time.

---

# 12. Rainfall Anomaly

A useful feature is:

```text
rainfall_anomaly =
seasonal_rainfall - historical_baseline
```

The baseline period and methodology must be documented.

Avoid leakage by ensuring the baseline does not improperly use future test-period information.

---

# 13. Master Dataset

The target processed dataset should conceptually contain:

```text
year
district
season
yield
rainfall_mm
rainfall_anomaly
oni
dmi
oni_season_mean
dmi_season_mean
...
```

The final feature list should be determined after EDA.

Save:

```text
data/processed/paddy_climate_master.csv
```

or a suitable Parquet equivalent.

---

# 14. Exploratory Data Analysis

Analyze:

## Yield
- overall trend
- district trends
- Maha vs Yala
- distributions
- outliers
- year-to-year variation

## Rainfall
- district rainfall
- seasonal rainfall
- trends
- anomalies
- district differences

## ONI
- El Niño conditions
- La Niña conditions
- neutral conditions
- seasonal patterns

## DMI
- positive IOD
- negative IOD
- neutral conditions
- seasonal patterns

## Relationships

Investigate:

```text
Yield ↔ Rainfall
Yield ↔ ONI
Yield ↔ DMI
Yield ↔ Rainfall + ONI + DMI
```

Use appropriate:
- Pearson correlation
- Spearman correlation
- scatter plots
- heatmaps
- time-series plots
- distribution plots

Correlation must not be presented as proof of causality.

---

# 15. Business Intelligence Component

BI is a major project component.

Create interactive dashboard pages.

## Overview

Show:

- total districts
- years covered
- Maha average yield
- Yala average yield
- rainfall statistics
- latest available yield
- overall trends

## District Analysis

Filters:

```text
District
Season
Year range
```

Display:

- yield trend
- rainfall trend
- average yield
- best year
- worst year

## Climate Analysis

Display:

- ONI trend
- DMI trend
- rainfall trend
- yield trend
- climate/yield relationships

## Prediction

Inputs:

```text
District
Season
Climate variables
```

Output:

```text
Predicted yield
Model
Important features
Prediction uncertainty where supported
```

## Model Performance

Display:

```text
MAE
RMSE
R²
MAPE when appropriate
```

---

# 16. Machine Learning

Start with baselines:

1. Historical mean baseline
2. Linear Regression
3. Ridge Regression

Then evaluate suitable nonlinear models:

4. Random Forest
5. Gradient Boosting
6. XGBoost if appropriate
7. LightGBM if appropriate

Do not include models simply to make the project look larger.

Choose models based on:
- data size
- interpretability
- performance
- computational cost

---

# 17. Prediction Target

Primary target:

```text
paddy yield
```

Investigate:

```text
unified model
```

versus:

```text
Maha model
Yala model
```

A district-specific model should only be used if there is enough data.

---

# 18. Temporal Validation

This is a time-dependent prediction problem.

Prefer:

```text
Earlier years → training
Later years → validation
Latest years → test
```

or appropriate time-series cross-validation.

A possible design is:

```text
Train: 1981–2016
Validation: 2017–2020
Test: 2021–2024
```

This is only an example. Determine the actual split after auditing the final usable period.

Never leak future information into training.

---

# 19. Model Evaluation

Use:

```text
MAE
RMSE
R²
```

MAPE may be used only when appropriate.

Compare models using the same test strategy.

Save prediction results:

```text
data/processed/predictions.csv
```

with fields such as:

```text
year
district
season
actual_yield
predicted_yield
model
split
```

---

# 20. Feature Importance and Explainability

Investigate:

- rainfall
- rainfall anomaly
- ONI
- DMI
- lag features
- district
- season

Use appropriate methods such as:

- model feature importance
- permutation importance
- SHAP if feasible

The goal is both prediction and understanding.

---

# 21. Web Application

Recommended architecture:

### Frontend
- React
- Tailwind/CSS
- Recharts or equivalent

### Backend
- FastAPI
- Python
- trained ML models

Possible API:

```text
GET  /api/health
GET  /api/districts
GET  /api/seasons
GET  /api/historical
GET  /api/climate
GET  /api/model-metrics
POST /api/predict
POST /api/ask
```

---

# 22. Web Pages

Create:

```text
Home
Dashboard
Historical Analysis
Climate Analysis
Prediction
Model Performance
AI Assistant
About
```

The UI should be modern, responsive, and professional, but correctness has priority over visual effects.

---

# 23. AI Assistant

The AI assistant should be **project-grounded**.

It must answer questions using actual project data, not hallucinated knowledge.

Architecture:

```text
User Question
      ↓
Question Classification
      ↓
Retrieve Relevant Project Data
      ↓
Perform Data Query / Calculation
      ↓
LLM Explanation
      ↓
Grounded Answer
```

Support questions such as:

### Historical
“What was the Maha yield in Kurunegala in 2018?”

### Climate
“What was the ONI in 2015?”

### Comparison
“Which district had the highest Yala yield?”

### Analysis
“How is rainfall related to yield?”

### Prediction
“What is the predicted yield for Kurunegala Yala?”

### Explanation
“Which features are most important for the prediction?”

For exact numerical questions, query the dataset/database instead of relying on LLM memory.

If information is unavailable, say so.

---

# 24. Future Prediction

Do not claim that the system can predict 2030 or another future year unless future climate inputs are actually available.

Future scenario prediction requires future inputs such as:

```text
future rainfall estimate
future ONI scenario
future DMI scenario
```

Such output must be labeled as:

```text
Scenario / forecast prediction
```

not an observed fact.

---

# 25. API / Live Data

Initially use the verified downloaded datasets.

Only add live climate APIs after the historical pipeline works.

Keep:

```text
research dataset
```

and:

```text
live operational data
```

separate.

Live API values must never silently rewrite the research dataset.

---

# 26. Testing

Create tests for:

```text
data loading
missing-value handling
season normalization
district normalization
dataset merging
feature engineering
model loading
prediction
API endpoints
invalid inputs
```

Suggested:

```text
tests/
├── test_data.py
├── test_features.py
├── test_models.py
└── test_api.py
```

---

# 27. Documentation

Maintain:

```text
README.md
PROJECT_INSTRUCTIONS.md
DATA_DICTIONARY.md
METHODOLOGY.md
```

The data dictionary should describe every final variable:

```text
Feature
Meaning
Unit
Source
Calculation
```

---

# 28. Important Research Limitations

The report should acknowledge that paddy yield can also depend on:

- fertilizer
- irrigation
- seed varieties
- pests and diseases
- agricultural policy
- technology
- land-use changes
- socioeconomic conditions

These variables may not currently be available.

Other limitations:

- CHIRPS district data currently ends in 2024
- climate indices are large-scale variables
- correlations do not prove causality
- future prediction requires future climate assumptions
- model performance depends on data quality and coverage

---

# 29. Development Order

Follow this sequence:

```text
1. Project setup
2. Dataset audit
3. Data cleaning
4. Dataset integration
5. Feature engineering
6. EDA
7. Statistical analysis
8. Baseline ML
9. Advanced ML
10. Model evaluation
11. BI dashboard
12. FastAPI backend
13. React frontend
14. AI assistant
15. Testing
16. Documentation
17. Final polishing
```

Do not skip directly to the UI or AI assistant.

---

# 30. Git

Use meaningful commits such as:

```text
init: create project structure
data: add dataset audit
data: clean yield datasets
data: integrate rainfall and yield
features: add climate features
analysis: add exploratory analysis
ml: add baseline models
ml: add advanced models
api: add prediction endpoints
frontend: add dashboard
ai: add project assistant
test: add API and model tests
docs: finalize documentation
```

Never commit `.env`, API keys, passwords, or unnecessary temporary files.

---

# 31. Quality Standard

The final project must be:

- scientifically defensible
- reproducible
- explainable
- visually polished
- responsive
- tested
- documented
- easy to demonstrate
- suitable for an undergraduate Data Science capstone

The project demonstrates:

```text
Data Engineering
+
Climate Data Analysis
+
Statistical Analysis
+
Machine Learning
+
Business Intelligence
+
Web Development
+
AI
```

---

# 32. Immediate Antigravity Task

When this file is added to the project folder:

## DO NOT build everything immediately.

First perform:

### A. Repository inspection
Report:
- current files
- folders
- Python version
- Node version
- installed dependencies
- available datasets

### B. Dataset inspection
Inspect every file and produce an audit.

### C. Identify ambiguities
Do not guess missing information.

List issues such as:
- exact yield units
- yield geographic level
- exact season definition
- missing years
- district-name mismatches
- duplicate records

### D. Create project skeleton

### E. Create reproducible data-audit scripts

Only after the audit is verified should integration begin.

---

# 33. Final Vision

The completed platform should let a user ask:

> What happened?

→ Historical yield analysis

> What climate conditions were associated with it?

→ Rainfall + ONI + DMI analysis

> Can we predict yield?

→ Machine-learning prediction

> Why did the model predict this?

→ Feature importance / explainability

> Can I ask questions naturally?

→ AI Assistant

The final system should therefore function as a:

## **Sri Lankan Paddy Climate Intelligence & Yield Prediction Platform**

Correctness comes before model score, UI, or AI features.
