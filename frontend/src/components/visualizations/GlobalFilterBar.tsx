import React from 'react';
import { Filter, X } from 'lucide-react';
import { useGlobalFilters } from '../../contexts/FilterContext';
import { useDistricts } from '../../hooks/useQueries';

export const GlobalFilterBar: React.FC = () => {
  const { filters, updateFilter, clearFilters } = useGlobalFilters();
  const { data: districtData } = useDistricts();

  const activeFilterCount = Object.values(filters).filter(v => v !== null).length;

  return (
    <div className="bg-card border border-border shadow-sm rounded-xl p-4 mb-6 sticky top-4 z-30 animate-in fade-in slide-in-from-top-4">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 font-semibold text-slate-800 dark:text-slate-800">
          <div className="p-2 bg-primary/10 text-primary rounded-lg">
            <Filter size={18} />
          </div>
          Global Filters
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm flex-1 md:justify-center">

          <select
            value={filters.district || ''}
            onChange={(e) => updateFilter('district', e.target.value || null)}
            className="border border-input bg-background rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="">All Districts</option>
            {districtData?.districts.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            value={filters.season || ''}
            onChange={(e) => updateFilter('season', e.target.value || null)}
            className="border border-input bg-background rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="">All Seasons</option>
            <option value="Maha">Maha</option>
            <option value="Yala">Yala</option>
          </select>

          <select
            value={filters.oniPhase || ''}
            onChange={(e) => updateFilter('oniPhase', e.target.value || null)}
            className="border border-input bg-background rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="">Any ONI Phase</option>
            <option value="El Nino">El Niño (ONI &gt; 0.5)</option>
            <option value="La Nina">La Niña (ONI &lt; -0.5)</option>
            <option value="Neutral">Neutral ONI</option>
          </select>

          <select
            value={filters.dmiPhase || ''}
            onChange={(e) => updateFilter('dmiPhase', e.target.value || null)}
            className="border border-input bg-background rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="">Any DMI Phase</option>
            <option value="Positive">Positive IOD (DMI &gt; 0.4)</option>
            <option value="Negative">Negative IOD (DMI &lt; -0.4)</option>
            <option value="Neutral">Neutral IOD</option>
          </select>
        </div>

        {activeFilterCount > 0 && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1.5 text-sm text-destructive hover:bg-destructive/10 px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            <X size={16} /> Clear All ({activeFilterCount})
          </button>
        )}
      </div>
    </div>
  );
};
