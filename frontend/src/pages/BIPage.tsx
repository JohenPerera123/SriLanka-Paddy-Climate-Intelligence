import React, { useMemo } from 'react';
import { useBI } from '../hooks/useQueries';
import { AlertTriangle, TrendingUp, TrendingDown, MapPin, CloudRain } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';

const BIPage: React.FC = () => {
  const { data: biData, isLoading, isError, refetch } = useBI();

  // Process insight calculations
  const insights = useMemo(() => {
    if (!biData) return null;

    // Highest & Lowest yield districts
    const sortedDistricts = [...biData.district_summary]
      .filter(d => d.average_yield !== null)
      .sort((a, b) => (b.average_yield || 0) - (a.average_yield || 0));
    
    const highestYield = sortedDistricts[0];
    const lowestYield = sortedDistricts[sortedDistricts.length - 1];

    // Season differences
    const maha = biData.season_comparison.find(s => s.season.toLowerCase() === 'maha');
    const yala = biData.season_comparison.find(s => s.season.toLowerCase() === 'yala');
    let seasonText = 'Balanced seasons';
    if (maha?.average_yield && yala?.average_yield) {
      seasonText = maha.average_yield > yala.average_yield 
        ? `Maha averages ${(maha.average_yield - yala.average_yield).toFixed(0)} kg/ha higher than Yala` 
        : `Yala averages ${(yala.average_yield - maha.average_yield).toFixed(0)} kg/ha higher than Maha`;
    }

    // Trend
    const firstDecade = biData.yearly_trends.slice(0, 10).reduce((acc, curr) => acc + (curr.average_yield || 0), 0) / 10;
    const lastDecade = biData.yearly_trends.slice(-10).reduce((acc, curr) => acc + (curr.average_yield || 0), 0) / 10;
    const trendText = lastDecade > firstDecade 
      ? 'Historical pattern indicates a long-term upward trend'
      : 'Historical pattern indicates a long-term downward trend';

    return {
      highestYield,
      lowestYield,
      seasonText,
      trendText
    };
  }, [biData]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-1/3 bg-slate-200 dark:bg-slate-800 rounded"></div>
        <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded mb-8"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>)}
        </div>
        <div className="h-[400px] bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
      </div>
    );
  }

  if (isError || !biData) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-4">
          <AlertTriangle size={32} />
          <div>
            <h3 className="font-semibold text-lg">Data Unreachable</h3>
            <p>Failed to load Business Intelligence data from the server.</p>
          </div>
        </div>
        <button onClick={() => refetch()} className="bg-red-100 hover:bg-red-200 px-6 py-2 rounded-lg font-medium transition-colors">
          Retry Connection
        </button>
      </div>
    );
  }

  // Pre-process for Grouped Bar Chart (Season Comparison)
  const seasonChartData = biData.season_comparison.map(s => ({
    name: s.season,
    'Yield (kg/ha)': s.average_yield ? Math.round(s.average_yield) : 0,
    'Rainfall (mm)': s.average_rainfall ? Math.round(s.average_rainfall) : 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Business Intelligence</h1>
        <p className="text-muted-foreground">Interactive dashboards visualizing historical agricultural trends and patterns.</p>
      </div>
      
      {/* Insight Cards */}
      {insights && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 text-blue-600 mb-2">
              <TrendingUp size={18} />
              <h3 className="text-sm font-semibold">Highest Yielding</h3>
            </div>
            <p className="text-xl font-bold">{insights.highestYield?.district}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {insights.highestYield?.average_yield?.toFixed(0)} kg/ha avg
            </p>
          </div>
          
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 text-red-600 mb-2">
              <TrendingDown size={18} />
              <h3 className="text-sm font-semibold">Lowest Yielding</h3>
            </div>
            <p className="text-xl font-bold">{insights.lowestYield?.district}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {insights.lowestYield?.average_yield?.toFixed(0)} kg/ha avg
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <CloudRain size={18} />
              <h3 className="text-sm font-semibold">Season Variance</h3>
            </div>
            <p className="text-sm font-medium mt-1 leading-snug">{insights.seasonText}</p>
            <p className="text-xs text-muted-foreground mt-1">Observed historical difference</p>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 text-purple-600 mb-2">
              <MapPin size={18} />
              <h3 className="text-sm font-semibold">Macro Trend</h3>
            </div>
            <p className="text-sm font-medium mt-1 leading-snug">{insights.trendText}</p>
            <p className="text-xs text-muted-foreground mt-1">Across 44 recorded years</p>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
        
        {/* District Comparison */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm lg:col-span-2 min-w-0">
          <h2 className="text-lg font-semibold mb-4 truncate">Average Yield by District</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={biData.district_summary.sort((a,b) => (b.average_yield || 0) - (a.average_yield || 0))}
                margin={{ top: 5, right: 30, left: 20, bottom: 60 }}
              >
                <defs>
                  <linearGradient id="biDistrictYield" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9}/>
                    <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.4}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  dataKey="district" 
                  angle={-45} 
                  textAnchor="end" 
                  height={80} 
                  tick={{fontSize: 11}} 
                />
                <YAxis 
                  width={60}
                  tickFormatter={(val) => val.toLocaleString()}
                  label={{ value: 'Yield (kg/ha)', angle: -90, position: 'insideLeft', offset: 0 }} 
                />
                <Tooltip 
                  formatter={(value: any) => [Math.round(Number(value)).toLocaleString(), 'kg/ha']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="average_yield" name="Average Yield" fill="url(#biDistrictYield)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Season Comparison */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm min-w-0">
          <h2 className="text-lg font-semibold mb-4 truncate">Season Comparison</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={seasonChartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="seasonYield" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9}/>
                    <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.4}/>
                  </linearGradient>
                  <linearGradient id="seasonRainfall" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.9}/>
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0.4}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" orientation="left" width={60} tickFormatter={(val) => val.toLocaleString()} />
                <YAxis yAxisId="right" orientation="right" width={40} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="Yield (kg/ha)" fill="url(#seasonYield)" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="Rainfall (mm)" fill="url(#seasonRainfall)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Historical Trend */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm lg:col-span-3 min-w-0">
          <h2 className="text-lg font-semibold mb-4 truncate">Historical Yield Trend (1981 - 2024)</h2>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={biData.yearly_trends}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="biHistoricalYield" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="year" />
                <YAxis 
                  width={70}
                  tickFormatter={(val) => val.toLocaleString()}
                  label={{ value: 'Average Yield (kg/ha)', angle: -90, position: 'insideLeft', offset: 0 }} 
                />
                <Tooltip 
                  formatter={(value: any) => [Math.round(Number(value)).toLocaleString(), 'kg/ha']}
                  labelFormatter={(label) => `Year: ${label}`}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="average_yield" 
                  name="Avg Yield" 
                  stroke="#8b5cf6" 
                  strokeWidth={3} 
                  fillOpacity={1}
                  fill="url(#biHistoricalYield)"
                  dot={{ r: 2 }} 
                  activeDot={{ r: 6 }} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default BIPage;
