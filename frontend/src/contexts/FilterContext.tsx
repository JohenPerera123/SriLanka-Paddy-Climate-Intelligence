import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { HistoryRecord } from '../api/client';

export interface FilterState {
  district: string | null;
  season: string | null;
  yearRange: [number, number] | null;
  oniPhase: 'El Nino' | 'La Nina' | 'Neutral' | null;
  dmiPhase: 'Positive' | 'Negative' | 'Neutral' | null;
}

interface FilterContextType {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  updateFilter: (key: keyof FilterState, value: any) => void;
  clearFilters: () => void;
  applyFilters: (data: HistoryRecord[]) => HistoryRecord[];
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [filters, setFilters] = useState<FilterState>({
    district: null,
    season: null,
    yearRange: null,
    oniPhase: null,
    dmiPhase: null,
  });

  const updateFilter = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      district: null,
      season: null,
      yearRange: null,
      oniPhase: null,
      dmiPhase: null,
    });
  };

  const applyFilters = (data: HistoryRecord[]): HistoryRecord[] => {
    return data.filter(record => {
      if (filters.district && record.district !== filters.district) return false;
      if (filters.season && record.season !== filters.season) return false;
      if (filters.yearRange) {
        if (record.year < filters.yearRange[0] || record.year > filters.yearRange[1]) return false;
      }
      if (filters.oniPhase) {
        if (!record.oni_mean && record.oni_mean !== 0) return false;
        if (filters.oniPhase === 'El Nino' && record.oni_mean < 0.5) return false;
        if (filters.oniPhase === 'La Nina' && record.oni_mean > -0.5) return false;
        if (filters.oniPhase === 'Neutral' && (record.oni_mean >= 0.5 || record.oni_mean <= -0.5)) return false;
      }
      if (filters.dmiPhase) {
        if (!record.dmi_mean && record.dmi_mean !== 0) return false;
        if (filters.dmiPhase === 'Positive' && record.dmi_mean <= 0.4) return false;
        if (filters.dmiPhase === 'Negative' && record.dmi_mean >= -0.4) return false;
        if (filters.dmiPhase === 'Neutral' && (record.dmi_mean > 0.4 || record.dmi_mean < -0.4)) return false;
      }
      return true;
    });
  };

  return (
    <FilterContext.Provider value={{ filters, setFilters, updateFilter, clearFilters, applyFilters }}>
      {children}
    </FilterContext.Provider>
  );
};

export const useGlobalFilters = () => {
  const context = useContext(FilterContext);
  if (context === undefined) {
    throw new Error('useGlobalFilters must be used within a FilterProvider');
  }
  return context;
};
