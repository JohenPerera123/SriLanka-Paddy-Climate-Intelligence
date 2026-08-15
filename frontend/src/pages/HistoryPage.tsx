import React, { useState } from 'react';
import { useHistory, useDistricts } from '../hooks/useQueries';
import { Filter, Search, AlertTriangle } from 'lucide-react';

const HistoryPage: React.FC = () => {
  const { data: districtsData } = useDistricts();
  
  const [filters, setFilters] = useState({
    district: '',
    season: '',
    start_year: '',
    end_year: ''
  });
  
  const [activeFilters, setActiveFilters] = useState({
    district: undefined as string | undefined,
    season: undefined as string | undefined,
    start_year: undefined as number | undefined,
    end_year: undefined as number | undefined
  });

  const { data: historyData, isLoading, isError, refetch } = useHistory(activeFilters);

  const handleApplyFilters = () => {
    setActiveFilters({
      district: filters.district || undefined,
      season: filters.season || undefined,
      start_year: filters.start_year ? Number(filters.start_year) : undefined,
      end_year: filters.end_year ? Number(filters.end_year) : undefined
    });
  };

  const handleResetFilters = () => {
    setFilters({ district: '', season: '', start_year: '', end_year: '' });
    setActiveFilters({ district: undefined, season: undefined, start_year: undefined, end_year: undefined });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Historical Analysis</h1>
        <p className="text-muted-foreground">Deep dive into historical paddy yield and climate data (1981 - 2024).</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4 font-semibold text-lg">
          <Filter size={18} />
          <h2>Data Filters</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">District</label>
            <select 
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
              value={filters.district}
              onChange={e => setFilters({...filters, district: e.target.value})}
            >
              <option value="">All Districts</option>
              {districtsData?.districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Season</label>
            <select 
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
              value={filters.season}
              onChange={e => setFilters({...filters, season: e.target.value})}
            >
              <option value="">All Seasons</option>
              <option value="Maha">Maha</option>
              <option value="Yala">Yala</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Start Year</label>
            <input 
              type="number" 
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
              value={filters.start_year}
              placeholder="e.g. 2000"
              onChange={e => setFilters({...filters, start_year: e.target.value})}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">End Year</label>
            <input 
              type="number" 
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
              value={filters.end_year}
              placeholder="e.g. 2010"
              onChange={e => setFilters({...filters, end_year: e.target.value})}
            />
          </div>
        </div>

        <div className="mt-4 flex gap-3">
          <button 
            onClick={handleApplyFilters}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Search size={16} /> Search
          </button>
          <button 
            onClick={handleResetFilters}
            className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md font-medium hover:bg-secondary/80 transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border flex justify-between items-center bg-slate-50">
          <h2 className="font-semibold text-lg">Results</h2>
          <span className="text-sm text-muted-foreground">
            {isLoading ? 'Loading...' : `${historyData?.total || 0} records found`}
          </span>
        </div>

        {isError && (
          <div className="p-8 text-center text-red-600 flex flex-col items-center gap-2">
            <AlertTriangle size={32} />
            <p className="font-medium">Failed to retrieve historical data.</p>
            <button onClick={() => refetch()} className="text-sm underline mt-2">Try again</button>
          </div>
        )}

        {!isLoading && !isError && historyData?.records.length === 0 && (
          <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-2">
            <Search size={32} className="opacity-20" />
            <p>No historical records match your current filters.</p>
          </div>
        )}

        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          {isLoading ? (
            <div className="p-8 flex justify-center items-center">
               <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <table className="w-full text-sm text-left relative">
              <thead className="text-xs text-muted-foreground uppercase bg-slate-100 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-3 font-semibold">Year</th>
                  <th className="px-6 py-3 font-semibold">District</th>
                  <th className="px-6 py-3 font-semibold">Season</th>
                  <th className="px-6 py-3 font-semibold text-right">Yield (kg/ha)</th>
                  <th className="px-6 py-3 font-semibold text-right">Rainfall (mm)</th>
                  <th className="px-6 py-3 font-semibold text-right">ONI Mean</th>
                  <th className="px-6 py-3 font-semibold text-right">DMI Mean</th>
                </tr>
              </thead>
              <tbody>
                {historyData?.records.map((row, idx) => (
                  <tr key={idx} className="border-b border-border hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium">{row.year}</td>
                    <td className="px-6 py-4">{row.district}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${row.season.toLowerCase() === 'maha' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {row.season}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      {row.yield_kg_per_ha !== null ? Math.round(row.yield_kg_per_ha).toLocaleString() : <span className="text-muted-foreground italic">Missing</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {row.rainfall_mm !== null ? row.rainfall_mm.toFixed(1) : '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {row.oni_mean !== null ? row.oni_mean.toFixed(2) : '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {row.dmi_mean !== null ? row.dmi_mean.toFixed(2) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
