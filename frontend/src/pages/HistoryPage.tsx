import React, { useState, useMemo } from 'react';
import { useHistory, useDistricts } from '../hooks/useQueries';
import { Filter, Search, AlertTriangle, Download, TrendingUp, CloudRain } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis
} from 'recharts';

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

  const handleDownloadCSV = () => {
    if (!historyData?.records) return;
    const headers = ['Year', 'District', 'Season', 'Yield_kg_ha', 'Rainfall_mm', 'ONI', 'DMI'];
    const rows = historyData.records.map(r => 
      [r.year, r.district, r.season, r.yield_kg_per_ha, r.rainfall_mm, r.oni_mean, r.dmi_mean].join(',')
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "paddyclimate_historical_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const trendData = useMemo(() => {
    if (!historyData?.records) return [];
    const grouped = historyData.records.reduce((acc, curr) => {
      if (!acc[curr.year]) acc[curr.year] = { year: curr.year, totalYield: 0, count: 0 };
      if (curr.yield_kg_per_ha) {
        acc[curr.year].totalYield += curr.yield_kg_per_ha;
        acc[curr.year].count += 1;
      }
      return acc;
    }, {} as Record<number, { year: number, totalYield: number, count: number }>);
    
    return Object.values(grouped)
      .map(g => ({ year: g.year, avgYield: g.count > 0 ? g.totalYield / g.count : 0 }))
      .sort((a, b) => a.year - b.year);
  }, [historyData]);

  const scatterData = useMemo(() => {
    if (!historyData?.records) return [];
    return historyData.records
      .filter(r => r.yield_kg_per_ha !== null && r.rainfall_mm !== null)
      .map(r => ({
        x: r.rainfall_mm,
        y: r.yield_kg_per_ha,
        z: 1, 
        name: `${r.district} (${r.year} ${r.season})`
      }));
  }, [historyData]);

  const insight = useMemo(() => {
    if (!scatterData.length) return "No data available for insights.";
    const avgY = scatterData.reduce((acc, curr) => acc + curr.y, 0) / scatterData.length;
    return `Based on ${scatterData.length} valid records, the average yield across this selection is ${Math.round(avgY).toLocaleString()} kg/ha.`;
  }, [scatterData]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto pb-12">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-foreground flex items-center gap-3">
            Historical Analysis
          </h1>
          <p className="text-muted-foreground text-lg">Deep dive into historical paddy yield and climate data (1981 - 2024).</p>
        </div>
        <button 
          onClick={handleDownloadCSV}
          disabled={!historyData || historyData.records.length === 0}
          className="bg-slate-800 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-slate-700 transition-all shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50">
        <div className="flex items-center gap-3 mb-6 border-b border-border pb-4 font-bold text-lg text-slate-800">
          <Filter size={20} className="text-primary" />
          <h2>Data Filters</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">District</label>
            <select 
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              value={filters.district}
              onChange={e => setFilters({...filters, district: e.target.value})}
            >
              <option value="">All Districts</option>
              {districtsData?.districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Season</label>
            <select 
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              value={filters.season}
              onChange={e => setFilters({...filters, season: e.target.value})}
            >
              <option value="">All Seasons</option>
              <option value="Maha">Maha</option>
              <option value="Yala">Yala</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Start Year</label>
            <input 
              type="number" 
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              value={filters.start_year}
              placeholder="e.g. 2000"
              onChange={e => setFilters({...filters, start_year: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">End Year</label>
            <input 
              type="number" 
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              value={filters.end_year}
              placeholder="e.g. 2010"
              onChange={e => setFilters({...filters, end_year: e.target.value})}
            />
          </div>
        </div>

        <div className="mt-6 flex gap-4 pt-4 border-t border-slate-100">
          <button 
            onClick={handleApplyFilters}
            className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-bold hover:bg-emerald-700 transition-all shadow-sm hover:shadow-md flex items-center gap-2"
          >
            <Search size={18} /> Apply Filters
          </button>
          <button 
            onClick={handleResetFilters}
            className="bg-slate-100 text-slate-600 border border-slate-200 px-6 py-2.5 rounded-lg font-bold hover:bg-slate-200 hover:text-slate-800 transition-all"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Analytics Charts */}
      {historyData && historyData.records.length > 0 && !isLoading && !isError && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Trend Chart */}
            <div className="bg-white border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50">
              <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                <div className="p-2 bg-purple-50 rounded-lg text-purple-600"><TrendingUp size={20} /></div>
                <h2 className="text-xl font-bold text-slate-800">Filtered Yield Trend over Time</h2>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                    <defs>
                      <linearGradient id="colorFilteredYield" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9333ea" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.6} />
                    <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                    <YAxis width={60} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => val.toLocaleString()} />
                    <Tooltip 
                      formatter={(value: any) => [Math.round(Number(value)).toLocaleString(), 'Avg Yield (kg/ha)']}
                      labelFormatter={(label) => `Year: ${label}`}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area type="monotone" dataKey="avgYield" stroke="#9333ea" fillOpacity={1} fill="url(#colorFilteredYield)" strokeWidth={3} activeDot={{ r: 6, strokeWidth: 0, fill: '#9333ea' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Scatter Chart */}
            <div className="bg-white border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50">
              <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-500"><CloudRain size={20} /></div>
                <h2 className="text-xl font-bold text-slate-800">Rainfall vs Yield (Scatter)</h2>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.6} />
                    <XAxis type="number" dataKey="x" name="Rainfall" unit="mm" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                    <YAxis type="number" dataKey="y" name="Yield (kg/ha)" width={60} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => val.toLocaleString()} />
                    <ZAxis type="number" dataKey="z" range={[40, 40]} />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: any, name: string) => [Math.round(Number(value)).toLocaleString(), name]}
                    />
                    <Scatter name="Yield vs Rain" data={scatterData} fill="#3b82f6" opacity={0.6} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          
          <div className="bg-emerald-50 border-l-4 border-l-emerald-500 border-y border-r border-emerald-200 text-emerald-900 rounded-r-lg p-5 flex gap-4 shadow-sm">
            <div className="text-sm">
              <p className="font-bold text-base mb-1 text-emerald-800">Dynamic AI Insight</p>
              <p className="leading-relaxed">{insight}</p>
            </div>
          </div>
        </>
      )}

      <div className="bg-card border border-border rounded-2xl shadow-md shadow-slate-200/50 overflow-hidden flex flex-col">
        <div className="p-5 border-b border-border flex justify-between items-center bg-slate-50/80">
          <h2 className="font-bold text-lg text-slate-800">Historical Records Table</h2>
          <span className="text-sm font-semibold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
            {isLoading ? 'Querying...' : `${historyData?.total.toLocaleString() || 0} records`}
          </span>
        </div>

        {isError && (
          <div className="p-12 text-center text-destructive flex flex-col items-center gap-3 bg-destructive/5">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
              <AlertTriangle size={32} />
            </div>
            <p className="font-bold text-lg">Failed to retrieve historical data.</p>
            <button onClick={() => refetch()} className="text-sm font-semibold hover:underline bg-white px-4 py-2 rounded-lg border border-destructive/20 shadow-sm">Retry Query</button>
          </div>
        )}

        {!isLoading && !isError && historyData?.records.length === 0 && (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-4 bg-slate-50/50">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100">
              <Search size={40} className="text-slate-300" />
            </div>
            <p className="text-lg font-medium">No historical records match your current filters.</p>
            <button onClick={handleResetFilters} className="text-primary font-semibold hover:underline">Clear filters</button>
          </div>
        )}

        <div className="w-full">
          {isLoading ? (
            <div className="p-16 flex flex-col justify-center items-center gap-4 bg-slate-50/50">
               <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
               <p className="text-slate-500 font-medium">Loading datasets...</p>
            </div>
          ) : (
            <>
              {/* Desktop View: Table */}
              <div className="hidden md:block overflow-auto max-h-[600px] custom-scrollbar w-full">
                <table className="w-full text-sm text-left relative min-w-full">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-100 sticky top-0 z-10 shadow-sm">
                    <tr>
                      <th className="px-4 lg:px-6 py-4 font-bold tracking-wider">Year</th>
                      <th className="px-4 lg:px-6 py-4 font-bold tracking-wider">District</th>
                      <th className="px-4 lg:px-6 py-4 font-bold tracking-wider">Season</th>
                      <th className="px-4 lg:px-6 py-4 font-bold tracking-wider text-right">Yield (kg/ha)</th>
                      <th className="px-4 lg:px-6 py-4 font-bold tracking-wider text-right">Rainfall (mm)</th>
                      <th className="px-4 lg:px-6 py-4 font-bold tracking-wider text-right">ONI</th>
                      <th className="px-4 lg:px-6 py-4 font-bold tracking-wider text-right">DMI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {historyData?.records.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-4 lg:px-6 py-4 font-semibold text-slate-700">{row.year}</td>
                        <td className="px-4 lg:px-6 py-4 font-medium text-slate-600">{row.district}</td>
                        <td className="px-4 lg:px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider ${row.season.toLowerCase() === 'maha' ? 'bg-blue-100 text-blue-800 border border-blue-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'}`}>
                            {row.season}
                          </span>
                        </td>
                        <td className="px-4 lg:px-6 py-4 text-right font-bold text-slate-800">
                          {row.yield_kg_per_ha !== null ? Math.round(row.yield_kg_per_ha).toLocaleString() : <span className="text-slate-400 italic font-normal px-2 py-1 bg-slate-100 rounded text-xs">Missing</span>}
                        </td>
                        <td className="px-4 lg:px-6 py-4 text-right font-medium text-slate-600 text-xs lg:text-sm">
                          {row.rainfall_mm !== null ? row.rainfall_mm.toFixed(1) : '-'}
                        </td>
                        <td className="px-4 lg:px-6 py-4 text-right font-medium text-slate-600 text-xs lg:text-sm">
                          {row.oni_mean !== null ? row.oni_mean.toFixed(2) : '-'}
                        </td>
                        <td className="px-4 lg:px-6 py-4 text-right font-medium text-slate-600 text-xs lg:text-sm">
                          {row.dmi_mean !== null ? row.dmi_mean.toFixed(2) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile View: Cards */}
              <div className="md:hidden flex flex-col divide-y divide-slate-100 overflow-y-auto max-h-[600px]">
                {historyData?.records.map((row, idx) => (
                  <div key={idx} className="p-4 bg-white hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-slate-800 text-base">{row.district}</h3>
                          <span className="text-slate-400 text-sm font-medium">{row.year}</span>
                        </div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${row.season.toLowerCase() === 'maha' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {row.season}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Yield</p>
                        <p className="font-bold text-slate-800">
                          {row.yield_kg_per_ha !== null ? Math.round(row.yield_kg_per_ha).toLocaleString() : <span className="text-slate-400 italic font-normal">N/A</span>}
                          {row.yield_kg_per_ha !== null && <span className="text-xs text-slate-500 font-normal ml-1">kg/ha</span>}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Rainfall</p>
                        <p className="font-semibold text-slate-700 text-xs">{row.rainfall_mm !== null ? row.rainfall_mm.toFixed(1) : '-'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">ONI</p>
                        <p className="font-semibold text-slate-700 text-xs">{row.oni_mean !== null ? row.oni_mean.toFixed(2) : '-'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">DMI</p>
                        <p className="font-semibold text-slate-700 text-xs">{row.dmi_mean !== null ? row.dmi_mean.toFixed(2) : '-'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
