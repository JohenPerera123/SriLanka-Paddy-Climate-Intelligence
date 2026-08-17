import axios from 'axios';

// --- Phase 6.2A Interfaces ---
export interface SummaryResponse {
  districts_covered: number;
  historical_years: number;
  average_yield: number | null;
  average_rainfall: number | null;
  total_observations: number;
  maha_observations: number;
  yala_observations: number;
  missing_yield_count: number;
}

export interface DistrictSummary {
  district: string;
  average_yield: number | null;
  average_rainfall: number | null;
}

export interface SeasonComparison {
  season: string;
  average_yield: number | null;
  average_rainfall: number | null;
}

export interface YearlyTrend {
  year: number;
  average_yield: number | null;
  average_rainfall: number | null;
}

export interface BIResponse {
  district_summary: DistrictSummary[];
  season_comparison: SeasonComparison[];
  yearly_trends: YearlyTrend[];
}

export interface DistrictResponse {
  districts: string[];
}

// --- Phase 6.2B Interfaces ---
export interface ClimateYearlyStats {
  year: number;
  oni_mean: number | null;
  oni_std: number | null;
  dmi_mean: number | null;
  dmi_std: number | null;
  rainfall_mean: number | null;
}

export interface ClimateResponse {
  yearly_stats: ClimateYearlyStats[];
  maha_rainfall_avg: number | null;
  yala_rainfall_avg: number | null;
}

export interface HistoryRecord {
  year: number;
  district: string;
  season: string;
  yield_kg_per_ha: number | null;
  rainfall_mm: number | null;
  oni_mean: number | null;
  dmi_mean: number | null;
}

export interface HistoryResponse {
  records: HistoryRecord[];
  total: number;
}

export interface HistoryFilters {
  district?: string;
  season?: string;
  start_year?: number;
  end_year?: number;
}

export interface PredictionRequest {
  district: string;
  year: number;
  season: string;
  rainfall_mm: number;
  oni_mean: number;
  dmi_mean: number;
}

export interface PredictionResponse {
  predicted_yield: number;
  district: string;
  year: number;
  season: string;
  model_name: string;
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface MapDirective {
  district: string;
  metric: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
}

export interface ChatResponse {
  reply: string;
  structured_data?: any;
  map_directive?: MapDirective;
}

export interface ModelInsightsResponse {
  model: string;
  test_r2: number;
  test_rmse: number;
  test_mae: number;
  test_mape: number;
  validation_strategy: string;
  top_features_shap: string[];
  note: string;
}

export interface ModelComparisonMetric {
  model: string;
  cv_mean_rmse: number;
  cv_std_rmse: number;
  r2: number;
  rmse: number;
  mae: number;
  mape: number;
}

export interface ModelComparisonResultResponse {
  models: ModelComparisonMetric[];
  production_model: string;
  best_cv_model: string;
  best_test_model: string;
  production_decision: string;
  statistical_justification: string;
}

export const api = {
  getSummary: async (): Promise<SummaryResponse> => {
    const response = await apiClient.get<SummaryResponse>('/api/summary');
    return response.data;
  },
  getBI: async (): Promise<BIResponse> => {
    const response = await apiClient.get<BIResponse>('/api/bi');
    return response.data;
  },
  getDistricts: async (): Promise<DistrictResponse> => {
    const response = await apiClient.get<DistrictResponse>('/api/districts');
    return response.data;
  },
  getClimate: async (): Promise<ClimateResponse> => {
    const response = await apiClient.get<ClimateResponse>('/api/climate');
    return response.data;
  },
  getHistory: async (filters: HistoryFilters = {}): Promise<HistoryResponse> => {
    const response = await apiClient.get<HistoryResponse>('/api/history', { params: filters });
    return response.data;
  },
  predictYield: async (req: PredictionRequest): Promise<PredictionResponse> => {
    const response = await apiClient.post<PredictionResponse>('/api/predict', req);
    return response.data;
  },
  
  chat: async (req: ChatRequest): Promise<ChatResponse> => {
    const response = await apiClient.post<ChatResponse>('/api/chat', req);
    return response.data;
  },
  
  getModelInsights: async (): Promise<ModelInsightsResponse> => {
    const response = await apiClient.get<ModelInsightsResponse>('/api/model-insights');
    return response.data;
  },
  
  getModelComparison: async (): Promise<ModelComparisonResultResponse> => {
    const response = await apiClient.get<ModelComparisonResultResponse>('/api/model-comparison');
    return response.data;
  }
};

