import React from 'react';
import { useClimate, useHistory } from '../hooks/useQueries';
import { AlertTriangle, CloudSun, CloudRain, Droplets, TrendingUp } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';

const ClimatePage: React.FC = () => {
  const { data: climateData, isLoading, isError, refetch } = useClimate();
  const { data: historyData } = useHistory({});

  const scatterData = React.useMemo(() => {
    if (!historyData?.records) return [];
    return historyData.records
      .filter(r => r.yield_kg_per_ha !== null && r.oni_mean !== null && r.dmi_mean !== null)
      .map(r => ({
        yield: r.yield_kg_per_ha,
        oni: r.oni_mean,
        dmi: r.dmi_mean,
        z: 1,
        name: `${r.district} (${r.year} ${r.season})`
      }));
  }, [historyData]);

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse p-2">
        <div className="h-12 w-1/3 bg-slate-200 rounded-lg"></div>
        <div className="h-4 w-1/2 bg-slate-200 rounded mb-8"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-32 bg-slate-200 rounded-2xl"></div>
          <div className="h-32 bg-slate-200 rounded-2xl"></div>
        </div>
        <div className="h-[400px] bg-slate-200 rounded-2xl"></div>
      </div>
    );
  }

  if (isError || !climateData) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 text-destructive p-6 rounded-2xl flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <AlertTriangle size={32} />
          <div>
            <h3 className="font-bold text-lg">Data Unreachable</h3>
            <p className="font-medium text-sm">Failed to load Climate Intelligence data from the server.</p>
          </div>
        </div>
        <button onClick={() => refetch()} className="bg-destructive/20 hover:bg-destructive/30 px-6 py-2.5 rounded-xl font-bold transition-colors">
          Retry Connection
        </button>
      </div>
    );
  }

  // Formatting for charts
  const chartData = climateData.yearly_stats.map(y => ({
    ...y,
    oni_mean: y.oni_mean ? Number(y.oni_mean.toFixed(2)) : 0,
    dmi_mean: y.dmi_mean ? Number(y.dmi_mean.toFixed(2)) : 0,
    rainfall_mean: y.rainfall_mean ? Number(y.rainfall_mean.toFixed(0)) : 0,
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto pb-12">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-border">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-foreground flex items-center gap-3">
          <CloudSun className="text-primary" size={32} /> Climate Intelligence
        </h1>
        <p className="text-muted-foreground text-lg">Historical macro-climate tracking of El Niño Southern Oscillation (ONI), Indian Ocean Dipole (DMI), and National Rainfall.</p>
      </div>

      <div className="bg-blue-50/50 border-l-4 border-l-blue-500 border-y border-r border-blue-200 text-blue-900 rounded-r-lg p-5 flex gap-4 shadow-sm">
        <div className="text-sm">
          <p className="font-bold text-base mb-1 text-blue-800">Historical Context</p>
          <p className="leading-relaxed">All visualizations below represent <em>historical observations</em> utilized by the ML model for training. They are not predictive forecasts of future weather patterns.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50 flex items-center gap-5">
          <div className="bg-primary/10 text-primary p-4 rounded-2xl">
            <CloudRain size={28} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Mean Maha Rainfall</h3>
            <p className="text-4xl font-black text-slate-800">{climateData.maha_rainfall_avg?.toFixed(0) || 'N/A'} <span className="text-lg font-bold text-slate-400">mm</span></p>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50 flex items-center gap-5">
          <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl">
            <Droplets size={28} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Mean Yala Rainfall</h3>
            <p className="text-4xl font-black text-slate-800">{climateData.yala_rainfall_avg?.toFixed(0) || 'N/A'} <span className="text-lg font-bold text-slate-400">mm</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 min-w-0">
        {/* ENSO/ONI Chart */}
        <div className="bg-white border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50 lg:col-span-2 min-w-0">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
            <div className="p-2 bg-orange-50 rounded-lg text-orange-500"><CloudSun size={20} /></div>
            <h2 className="text-xl font-bold text-slate-800">Macro-Climate Indices (ONI & DMI) over Time</h2>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorONI" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorDMI" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.6} vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis label={{ value: 'Index Magnitude', angle: -90, position: 'insideLeft', offset: 0, fill: '#64748b', fontSize: 13, fontWeight: 600 }} width={60} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', backgroundColor: 'rgba(255, 255, 255, 0.95)' }} 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white/95 backdrop-blur shadow-xl border border-slate-100 p-4 rounded-xl">
                          <p className="font-bold text-slate-800 mb-2 border-b border-slate-100 pb-2">{label}</p>
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                            <p className="text-sm text-slate-600 font-medium">ONI (ENSO): <span className="font-bold text-slate-900">{Number(payload[0]?.value).toFixed(2)}</span></p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                            <p className="text-sm text-slate-600 font-medium">DMI (IOD): <span className="font-bold text-slate-900">{Number(payload[1]?.value).toFixed(2)}</span></p>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                <ReferenceLine y={0.5} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'El Niño Threshold', fill: '#ef4444', fontSize: 12 }} />
                <ReferenceLine y={-0.5} stroke="#3b82f6" strokeDasharray="3 3" label={{ position: 'insideBottomLeft', value: 'La Niña Threshold', fill: '#3b82f6', fontSize: 12 }} />
                <Area type="monotone" dataKey="oni_mean" name="ONI (ENSO)" stroke="#f97316" fillOpacity={1} fill="url(#colorONI)" strokeWidth={3} dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8, strokeWidth: 0 }} />
                <Area type="monotone" dataKey="dmi_mean" name="DMI (IOD)" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorDMI)" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rainfall Chart */}
        <div className="bg-white border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50 lg:col-span-2 min-w-0">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-500"><CloudRain size={20} /></div>
            <h2 className="text-xl font-bold text-slate-800">Average District Rainfall Trend</h2>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorClimateRainfall" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.6} vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis label={{ value: 'Rainfall (mm)', angle: -90, position: 'insideLeft', offset: 0, fill: '#64748b', fontSize: 13, fontWeight: 600 }} width={60} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', backgroundColor: 'rgba(255, 255, 255, 0.95)' }} 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white/95 backdrop-blur shadow-xl border border-slate-100 p-4 rounded-xl">
                          <p className="font-bold text-slate-800 mb-2 border-b border-slate-100 pb-2">{label} Trend</p>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                            <p className="text-sm text-slate-600 font-medium">Avg Rainfall: <span className="font-bold text-blue-600 text-lg">{Number(payload[0]?.value).toFixed(0)} <span className="text-sm">mm</span></span></p>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area type="monotone" dataKey="rainfall_mean" name="Avg Rainfall" stroke="#3b82f6" fillOpacity={1} fill="url(#colorClimateRainfall)" strokeWidth={4} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ONI Scatter */}
        <div className="bg-white border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
            <div className="p-2 bg-orange-50 rounded-lg text-orange-500"><TrendingUp size={20} /></div>
            <h2 className="text-xl font-bold text-slate-800">ONI vs Yield Correlation</h2>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.6} />
                <XAxis type="number" dataKey="oni" name="ONI" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis type="number" dataKey="yield" name="Yield (kg/ha)" width={60} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => val.toLocaleString()} />
                <ZAxis type="number" dataKey="z" range={[40, 40]} />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any, name: string) => [Number(value).toLocaleString(), name]}
                />
                <Scatter name="Yield vs ONI" data={scatterData} fill="#f97316" opacity={0.4} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* DMI Scatter */}
        <div className="bg-white border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600"><TrendingUp size={20} /></div>
            <h2 className="text-xl font-bold text-slate-800">DMI vs Yield Correlation</h2>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.6} />
                <XAxis type="number" dataKey="dmi" name="DMI" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis type="number" dataKey="yield" name="Yield (kg/ha)" width={60} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => val.toLocaleString()} />
                <ZAxis type="number" dataKey="z" range={[40, 40]} />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any, name: string) => [Number(value).toLocaleString(), name]}
                />
                <Scatter name="Yield vs DMI" data={scatterData} fill="#8b5cf6" opacity={0.4} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClimatePage;
