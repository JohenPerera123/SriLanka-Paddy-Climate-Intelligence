import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../api/client';
import type { HistoryFilters, PredictionRequest, ChatRequest } from '../api/client';

export const useSummary = () => {
  return useQuery({
    queryKey: ['summary'],
    queryFn: api.getSummary,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useBI = () => {
  return useQuery({
    queryKey: ['bi'],
    queryFn: api.getBI,
    staleTime: 1000 * 60 * 5,
  });
};

export const useDistricts = () => {
  return useQuery({
    queryKey: ['districts'],
    queryFn: api.getDistricts,
    staleTime: 1000 * 60 * 60, // 1 hour (rarely changes)
  });
};

export const useClimate = () => {
  return useQuery({
    queryKey: ['climate'],
    queryFn: api.getClimate,
    staleTime: 1000 * 60 * 5,
  });
};

export const useHistory = (filters: HistoryFilters) => {
  return useQuery({
    queryKey: ['history', filters],
    queryFn: () => api.getHistory(filters),
    staleTime: 1000 * 60 * 5,
  });
};

export const usePredictYield = () => {
  return useMutation({
    mutationFn: (req: PredictionRequest) => api.predictYield(req)
  });
};

export const useChat = () => {
  return useMutation({
    mutationFn: (req: ChatRequest) => api.chat(req)
  });
};

export const useModelInsights = () => {
  return useQuery({
    queryKey: ['model-insights'],
    queryFn: api.getModelInsights,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useModelComparison = () => {
  return useQuery({
    queryKey: ['model-comparison'],
    queryFn: api.getModelComparison,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};
