from pydantic import BaseModel
from typing import List, Optional, Dict, Any, Union

class PredictionRequest(BaseModel):
    district: str
    year: int
    season: str
    rainfall_mm: float
    oni_mean: float
    dmi_mean: float
    # Optional defaults for prediction if the user doesn't provide them
    oni_std: float = 0.2
    oni_min: float = -0.5
    oni_max: float = 0.5
    dmi_std: float = 0.2
    dmi_min: float = -0.5
    dmi_max: float = 0.5

class PredictionResponse(BaseModel):
    predicted_yield: float
    district: str
    year: int
    season: str
    model_name: str

class DistrictResponse(BaseModel):
    districts: List[str]

class SummaryResponse(BaseModel):
    districts_covered: int
    historical_years: int
    average_yield: Optional[float]
    average_rainfall: Optional[float]
    total_observations: int
    maha_observations: int
    yala_observations: int
    missing_yield_count: int

class HistoryRecord(BaseModel):
    year: int
    district: str
    season: str
    yield_kg_per_ha: Optional[float]
    rainfall_mm: Optional[float]
    oni_mean: Optional[float]
    dmi_mean: Optional[float]

class HistoryResponse(BaseModel):
    records: List[HistoryRecord]
    total: int

class DistrictSummary(BaseModel):
    district: str
    average_yield: Optional[float]
    average_rainfall: Optional[float]

class SeasonComparison(BaseModel):
    season: str
    average_yield: Optional[float]
    average_rainfall: Optional[float]

class YearlyTrend(BaseModel):
    year: int
    average_yield: Optional[float]
    average_rainfall: Optional[float]

class BIResponse(BaseModel):
    district_summary: List[DistrictSummary]
    season_comparison: List[SeasonComparison]
    yearly_trends: List[YearlyTrend]

class ClimateYearlyStats(BaseModel):
    year: int
    oni_mean: Optional[float]
    oni_std: Optional[float]
    dmi_mean: Optional[float]
    dmi_std: Optional[float]
    rainfall_mean: Optional[float]

class ClimateResponse(BaseModel):
    yearly_stats: List[ClimateYearlyStats]
    maha_rainfall_avg: Optional[float]
    yala_rainfall_avg: Optional[float]
