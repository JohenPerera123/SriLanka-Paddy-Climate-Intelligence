import React from 'react';
import { useClimate } from '../hooks/useQueries';
import { AlertTriangle, CloudSun, CloudRain, Droplets } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

const ClimatePage: React.FC = () => {
  const { data: climateData, isLoading, isError, refetch } = useClimate();

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-1/3 bg-slate-200 dark:bg-slate-800 rounded"></div>
        <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded mb-8"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        </div>
        <div className="h-[400px] bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
      </div>
    );
  }

  if (isError || !climateData) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-4">
          <AlertTriangle size={32} />
          <div>
            <h3 className="font-semibold text-lg">Data Unreachable</h3>
            <p>Failed to load Climate Intelligence data from the server.</p>
          </div>
        </div>
        <button onClick={() => refetch()} className="bg-red-100 hover:bg-red-200 px-6 py-2 rounded-lg font-medium transition-colors">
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Climate Intelligence</h1>
        <p className="text-muted-foreground">Historical analysis of Oceanic Niño Index (ONI), Dipole Mode Index (DMI), and Rainfall.</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-4 text-sm">
        <p><strong>Note:</strong> All visualizations below represent <em>historical observations</em>. They are not predictive forecasts of future weather patterns.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex items-center gap-4">
          <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
            <CloudRain size={24} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground">Global Avg Maha Rainfall</h3>
            <p className="text-2xl font-bold">{climateData.maha_rainfall_avg?.toFixed(0) || 'N/A'} <span className="text-sm font-normal text-muted-foreground">mm</span></p>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex items-center gap-4">
          <div className="bg-emerald-100 text-emerald-600 p-3 rounded-lg">
            <Droplets size={24} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground">Global Avg Yala Rainfall</h3>
            <p className="text-2xl font-bold">{climateData.yala_rainfall_avg?.toFixed(0) || 'N/A'} <span className="text-sm font-normal text-muted-foreground">mm</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ENSO/ONI Chart */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <CloudSun className="text-orange-500" />
            <h2 className="text-lg font-semibold">Macro-Climate Indices (ONI & DMI) over Time</h2>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="year" />
                <YAxis label={{ value: 'Index Magnitude', angle: -90, position: 'insideLeft', offset: -10 }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                <Legend />
                <ReferenceLine y={0.5} stroke="red" strokeDasharray="3 3" label="El Niño Threshold" />
                <ReferenceLine y={-0.5} stroke="blue" strokeDasharray="3 3" label="La Niña Threshold" />
                <Line type="monotone" dataKey="oni_mean" name="ONI (ENSO)" stroke="#f97316" strokeWidth={2} dot={{ r: 1 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="dmi_mean" name="DMI (IOD)" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 1 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rainfall Chart */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <CloudRain className="text-blue-500" />
            <h2 className="text-lg font-semibold">Average District Rainfall Trend</h2>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="year" />
                <YAxis label={{ value: 'Rainfall (mm)', angle: -90, position: 'insideLeft', offset: -10 }} />
                <Tooltip 
                  formatter={(value: any) => [`${value} mm`, 'Rainfall']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} 
                />
                <Line type="monotone" dataKey="rainfall_mean" name="Avg Rainfall" stroke="#3b82f6" strokeWidth={3} dot={{ r: 2 }} activeDot={{ r: 6 }} fill="#bfdbfe" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClimatePage;
