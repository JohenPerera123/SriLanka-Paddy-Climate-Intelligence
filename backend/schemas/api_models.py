from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class SummaryResponse(BaseModel):
    districts_covered: int
    historical_years: int
    average_yield: Optional[float]
    average_rainfall: Optional[float]
    total_observations: int
    maha_observations: int
    yala_observations: int
    missing_yield_count: int

class PredictionRequest(BaseModel):
    district: str
    year: int
    season: str
    rainfall_mm: float
    oni_mean: float
    dmi_mean: float

class PredictionResponse(BaseModel):
    predicted_yield: float
    district: str
    year: int
    season: str
    model_name: str

class DistrictSummary(BaseModel):
    district: str
    average_yield: Optional[float]
    average_rainfall: Optional[float]

class DistrictResponse(BaseModel):
    districts: List[str]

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

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

class MapDirective(BaseModel):
    district: str
    metric: str

class ChatResponse(BaseModel):
    reply: str
    structured_data: Optional[Dict[str, Any]] = None
    map_directive: Optional[MapDirective] = None

class ModelInsightsResponse(BaseModel):
    model: str
    test_r2: float
    test_rmse: float
    test_mae: float
    test_mape: float
    validation_strategy: str
    top_features_shap: List[str]
    note: str

class ModelComparisonMetric(BaseModel):
    model: str
    cv_mean_rmse: float
    cv_std_rmse: float
    r2: float
    rmse: float
    mae: float
    mape: float

class ModelComparisonResultResponse(BaseModel):
    models: List[ModelComparisonMetric]
    production_model: str
    best_cv_model: str
    best_test_model: str
    production_decision: str
    statistical_justification: str
