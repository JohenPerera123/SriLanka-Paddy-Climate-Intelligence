# Phase 6.1 — Backend Data API Integration

## Overview
This document outlines the architecture and endpoints of the Real Backend Data API Integration implemented in Phase 6.1. The API now loads the master historical dataset (`paddy_climate_master.csv`) upon startup and serves it efficiently for analytical dashboards, machine learning insights, and historical reviews without altering or risking the integrity of the underlying CSV.

## Data Service Layer
Located at `backend/services/data_service.py`, the `DataService` uses a Singleton pattern to instantiate and load the dataset exactly once on application startup.
- Uses `pandas` to query, filter, and aggregate metrics.
- Converts all `NaN` values to `None` so they safely serialize into JSON `null` for the frontend.

## Pydantic Schemas
Strictly typed JSON responses are enforced using Pydantic models in `backend/schemas/api_models.py`.

---

## Endpoints

### 1. `GET /api/districts`
Returns an alphabetical list of all districts found in the dataset.
**Response**:
```json
{
  "districts": ["Ampara", "Anuradhapura", "Badulla", "..."]
}
```

### 2. `GET /api/summary`
Returns global summary statistics derived directly from the loaded CSV.
**Response**:
```json
{
  "districts_covered": 25,
  "historical_years": 44,
  "average_yield": 3541.6,
  "average_rainfall": 813.7,
  "total_observations": 2200,
  "maha_observations": 1100,
  "yala_observations": 1100,
  "missing_yield_count": 73
}
```

### 3. `GET /api/bi`
Serves aggregated arrays suitable for Business Intelligence dashboards (Recharts).
Returns:
- `district_summary`: Mean yield and rainfall grouped by district.
- `season_comparison`: Mean yield and rainfall grouped by season.
- `yearly_trends`: Mean yield and rainfall grouped by year.

### 4. `GET /api/climate`
Serves climate statistics focused on ONI and DMI.
Returns:
- `yearly_stats`: Average, standard deviation of ONI, DMI, and Rainfall per year.
- `maha_rainfall_avg`: Total dataset average Maha rainfall.
- `yala_rainfall_avg`: Total dataset average Yala rainfall.

### 5. `GET /api/history`
Exposes the granular raw historical data.
**Query Parameters**:
- `district` (Optional): e.g., 'Ampara'
- `season` (Optional): 'Maha' or 'Yala'
- `start_year` (Optional): e.g., 2000
- `end_year` (Optional): e.g., 2010

**Example Request**: `/api/history?district=Ampara&season=Maha&start_year=2000&end_year=2001`
**Response**:
```json
{
  "records": [
    {
      "year": 2000,
      "district": "Ampara",
      "season": "Maha",
      "yield_kg_per_ha": 4099.0,
      "rainfall_mm": 1210.08,
      "oni_mean": -0.61,
      "dmi_mean": -0.17
    },
    {
      "year": 2001,
      "district": "Ampara",
      "season": "Maha",
      "yield_kg_per_ha": 4607.0,
      "rainfall_mm": 814.86,
      "oni_mean": -0.16,
      "dmi_mean": -0.17
    }
  ],
  "total": 2
}
```
**Error Handling**: Returns HTTP `400` if parameters are invalid (e.g., misspelled district or `start_year > end_year`).

### 6. `POST /api/predict`
Maintains the existing ML inference pipeline without modifications. It loads the `best_yield_model.pkl` and outputs `predicted_yield`.

---

## Testing Results
- `pytest backend/tests -v` was executed.
- 11/11 tests passed flawlessly, including coverage for query parameter filtering and exception handling on invalid districts.
- Dataset integrity is fully preserved.
