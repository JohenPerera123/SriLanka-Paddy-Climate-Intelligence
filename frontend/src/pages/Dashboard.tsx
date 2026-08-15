import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Map, LineChart as LineChartIcon, MessageSquare, AlertTriangle, TrendingUp, CloudRain, History } from 'lucide-react';
import { useSummary, useBI } from '../hooks/useQueries';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const Dashboard: React.FC = () => {
  const { data: summary, isLoading: loadingSummary, isError: errorSummary, refetch: refetchSummary } = useSummary();
  const { data: biData, isLoading: loadingBI, isError: errorBI } = useBI();

  const isLoading = loadingSummary || loadingBI;
  const isError = errorSummary || errorBI;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-emerald-900 text-white p-8 md:p-12 shadow-xl border border-primary/20">
        <div className="absolute right-0 top-0 w-1/2 h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
        
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Agricultural Climate Intelligence
          </h1>
          <p className="text-lg text-emerald-100 mb-8 opacity-90 leading-relaxed">
            Data-driven insights for Sri Lankan paddy cultivation. Leverage historical yield metrics and macro-climate patterns to forecast agricultural productivity.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/prediction" className="bg-accent text-accent-foreground px-6 py-3 rounded-lg font-bold hover:bg-accent/90 transition-all flex items-center gap-2 shadow-md">
              Forecast Yield <ArrowRight size={18} strokeWidth={2.5} />
            </Link>
            <Link to="/explore/map" className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-all flex items-center gap-2">
              Geospatial Analysis <Map size={18} />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-5 shadow-sm h-32"></div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <AlertTriangle size={24} />
            <p className="font-bold">Failed to load dashboard metrics from the backend.</p>
          </div>
          <button onClick={() => refetchSummary()} className="bg-white/50 hover:bg-white border border-destructive/20 px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm">
            Retry Connection
          </button>
        </div>
      ) : summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 min-w-0">
          <div className="bg-white border-l-4 border-l-primary border border-border rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-default min-w-0">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Districts</h3>
              <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <Map size={18} />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-800 tracking-tight">{summary.districts_covered}</p>
            <p className="text-xs text-slate-500 mt-2 font-medium">National scope coverage</p>
          </div>
          <div className="bg-white border-l-4 border-l-slate-700 border border-border rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-default">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Historical Scope</h3>
              <div className="p-2 bg-slate-100 rounded-lg text-slate-600 group-hover:bg-slate-700 group-hover:text-white transition-colors">
                <History size={18} />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-800 tracking-tight">{summary.historical_years} <span className="text-lg text-slate-400 font-bold ml-1">yrs</span></p>
            <p className="text-xs text-slate-500 mt-2 font-medium">{summary.total_observations.toLocaleString()} total season records</p>
          </div>
          <div className="bg-white border-l-4 border-l-emerald-500 border border-border rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-default">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Avg Yield</h3>
              <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                <TrendingUp size={18} />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-800 tracking-tight">
              {summary.average_yield ? summary.average_yield.toLocaleString('en-US', { maximumFractionDigits: 0 }) : 'N/A'}
            </p>
            <p className="text-xs text-slate-500 mt-2 font-medium">kg / hectare globally</p>
          </div>
          <div className="bg-white border-l-4 border-l-blue-500 border border-border rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-default">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Mean Rainfall</h3>
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                <CloudRain size={18} />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-800 tracking-tight">
              {summary.average_rainfall ? summary.average_rainfall.toLocaleString('en-US', { maximumFractionDigits: 0 }) : 'N/A'}
            </p>
            <p className="text-xs text-slate-500 mt-2 font-medium">mm / season avg</p>
          </div>
        </div>
      )}

      {/* Charts Section */}
      {biData && !isLoading && !isError && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          
          {/* Yearly Trend */}
          <div className="bg-white border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50 min-w-0">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold flex items-center gap-3 text-slate-800">
                <div className="p-2 bg-primary/10 rounded-lg"><TrendingUp className="text-primary" size={20} /></div>
                National Yield Trend
              </h3>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={biData.yearly_trends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.6} />
                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} domain={['auto', 'auto']} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/95 backdrop-blur shadow-xl border border-slate-100 p-4 rounded-xl">
                            <p className="font-bold text-slate-800 mb-2 border-b border-slate-100 pb-2">{label}</p>
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-3 h-3 rounded-full bg-[#047857]"></div>
                              <p className="text-sm text-slate-600 font-medium">Avg Yield: <span className="font-bold text-slate-900">{Number(payload[0].payload.average_yield).toFixed(0)} kg/ha</span></p>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                              <p className="text-sm text-slate-600 font-medium">Rainfall: <span className="font-bold text-slate-900">{Number(payload[0].payload.average_rainfall).toFixed(0)} mm</span></p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line type="monotone" dataKey="average_yield" stroke="#047857" strokeWidth={4} dot={{ r: 4, fill: '#047857', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Rainfall Trend */}
          <div className="bg-white border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50 min-w-0">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold flex items-center gap-3 text-slate-800">
                <div className="p-2 bg-blue-50 rounded-lg"><CloudRain className="text-blue-500" size={20} /></div>
                Seasonal Rainfall Trend
              </h3>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={biData.yearly_trends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.6} />
                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/95 backdrop-blur shadow-xl border border-slate-100 p-4 rounded-xl">
                            <p className="font-bold text-slate-800 mb-2 border-b border-slate-100 pb-2">{label} Rainfall</p>
                            <p className="text-lg font-black text-blue-600">{Number(payload[0].value).toFixed(0)} <span className="text-sm font-bold text-slate-400">mm</span></p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ fill: '#f1f5f9' }}
                  />
                  <Bar dataKey="average_rainfall" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* District Comparison */}
          <div className="bg-white border border-border rounded-2xl p-6 shadow-md shadow-slate-200/50 lg:col-span-2 min-w-0">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold flex items-center gap-3 text-slate-800">
                <div className="p-2 bg-emerald-50 rounded-lg"><Map className="text-emerald-600" size={20} /></div>
                Top Performing Districts (Historical Avg)
              </h3>
            </div>
            <div className="h-80 w-full overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={biData.district_summary.sort((a, b) => (b.average_yield || 0) - (a.average_yield || 0)).slice(0, 15)} margin={{ top: 5, right: 20, bottom: 40, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.6} />
                  <XAxis dataKey="district" axisLine={false} tickLine={false} tick={{ fill: '#64748b', angle: -45, textAnchor: 'end', fontSize: 11 }} dy={20} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/95 backdrop-blur shadow-xl border border-slate-100 p-4 rounded-xl">
                            <p className="font-bold text-slate-800 mb-2 border-b border-slate-100 pb-2">{label} District</p>
                            <p className="text-lg font-black text-emerald-600 mb-1">{Number(payload[0].payload.average_yield).toFixed(0)} <span className="text-sm font-bold text-slate-400">kg/ha</span></p>
                            <p className="text-sm font-semibold text-blue-500">Avg Rain: {Number(payload[0].payload.average_rainfall).toFixed(0)} mm</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ fill: '#f1f5f9' }}
                  />
                  <Bar dataKey="average_yield" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-border/50 min-w-0">
        <Link to="/ai-assistant" className="group bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md hover:border-accent/50 transition-all flex items-start gap-4 min-w-0">
          <div className="w-12 h-12 shrink-0 bg-primary/10 text-primary rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
            <MessageSquare size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-1 text-foreground">AI Intelligence</h3>
            <p className="text-sm text-muted-foreground leading-snug">Interact with Gemini to analyze Sri Lankan agriculture trends in natural language.</p>
          </div>
        </Link>
        
        <Link to="/model-insights" className="group bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md hover:border-accent/50 transition-all flex items-start gap-4">
          <div className="w-12 h-12 shrink-0 bg-secondary-foreground/10 text-secondary-foreground rounded-xl flex items-center justify-center group-hover:bg-secondary-foreground group-hover:text-white transition-colors">
            <LineChartIcon size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-1 text-foreground">ML Architecture</h3>
            <p className="text-sm text-muted-foreground leading-snug">Inspect the XGBoost feature importances and validation metrics powering predictions.</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
