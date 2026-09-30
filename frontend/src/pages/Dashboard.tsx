import React, { useMemo } from 'react';
import { useHistory, useModelInsights, useSummary } from '../hooks/useQueries';
import { useGlobalFilters } from '../contexts/FilterContext';
import { GlobalFilterBar } from '../components/visualizations/GlobalFilterBar';
import { KPICard } from '../components/visualizations/KPICard';
import { YieldTrendChart, RainfallTrendChart, YieldRainfallScatter, DistrictRanking, ClimateIndexChart } from '../components/visualizations/Charts';
import { CorrelationMatrix, DistrictHeatmap, AnomalyChart, DistributionChart } from '../components/visualizations/AdvancedCharts';
import { AlertTriangle, Loader2, Sprout, CloudRain, Thermometer, Database, CheckCircle2, TrendingUp, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { data: allHistoryData, isLoading, isError, refetch } = useHistory({});
  const { data: summaryData } = useSummary();
  const { data: modelData } = useModelInsights();
  const { applyFilters } = useGlobalFilters();

  const filteredData = useMemo(() => {
    if (!allHistoryData?.records) return [];
    return applyFilters(allHistoryData.records);
  }, [allHistoryData, applyFilters]);

  const kpis = useMemo(() => {
    if (!filteredData.length) return null;

    let totalYield = 0, yieldCount = 0;
    let totalRainfall = 0, rainCount = 0;
    let totalONI = 0, oniCount = 0;
    
    const uniqueDistricts = new Set<string>();

    filteredData.forEach(d => {
      uniqueDistricts.add(d.district);
      if (d.yield_kg_per_ha !== null) { totalYield += d.yield_kg_per_ha; yieldCount++; }
      if (d.rainfall_mm !== null) { totalRainfall += d.rainfall_mm; rainCount++; }
      if (d.oni_mean !== null) { totalONI += d.oni_mean; oniCount++; }
    });

    const avgYield = yieldCount > 0 ? (totalYield / yieldCount) : 0;
    const avgRainfall = rainCount > 0 ? (totalRainfall / rainCount) : 0;
    const avgONI = oniCount > 0 ? (totalONI / oniCount) : 0;

    return {
      avgYield,
      avgRainfall,
      avgONI,
      districts: uniqueDistricts.size,
      records: filteredData.length
    };
  }, [filteredData]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground animate-in fade-in">
        <Loader2 size={48} className="animate-spin mb-4 text-primary" />
        <h2 className="text-xl font-bold text-slate-800">Initializing BI Engine...</h2>
        <p>Loading historical climate and yield records for analysis</p>
      </div>
    );
  }

  if (isError || !allHistoryData) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 text-destructive p-6 rounded-2xl flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <AlertTriangle size={32} />
          <div>
            <h3 className="font-bold text-lg">Data Unreachable</h3>
            <p className="font-medium text-sm">Failed to connect to the backend APIs. Please ensure the FastAPI server is running.</p>
          </div>
        </div>
        <button onClick={() => refetch()} className="bg-destructive/20 hover:bg-destructive/30 px-6 py-2.5 rounded-xl font-bold transition-colors">
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-slate-900">Sri Lankan Paddy Climate Intelligence</h1>
          <p className="text-slate-500 text-lg">Interactive Business Intelligence & Predictive Analytics Dashboard.</p>
        </div>
        <div className="hidden md:flex gap-2">
          {modelData && (
            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg border border-emerald-200 text-sm font-bold shadow-sm">
              <CheckCircle2 size={16} /> Model R²: {modelData.test_r2.toFixed(3)}
            </div>
          )}
        </div>
      </div>

      <GlobalFilterBar />

      {!kpis || filteredData.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 p-12 text-center rounded-xl text-slate-500">
          <AlertTriangle size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold text-lg">No Data Available</p>
          <p>Try adjusting your global filters to expand the search range.</p>
        </div>
      ) : (
        <>
          {/* ROW 1: KPI CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <KPICard title="Avg Yield" value={kpis.avgYield.toFixed(0)} unit="kg/ha" icon={Sprout} colorClass="bg-emerald-100 text-emerald-600" tooltip="Average yield for the filtered selection" />
            <KPICard title="Avg Rainfall" value={kpis.avgRainfall.toFixed(0)} unit="mm" icon={CloudRain} colorClass="bg-blue-100 text-blue-600" tooltip="Average rainfall for the filtered selection" />
            <KPICard title="Avg ONI (ENSO)" value={kpis.avgONI.toFixed(2)} icon={Thermometer} colorClass="bg-orange-100 text-orange-600" tooltip="Oceanic Niño Index (Mean)" />
            <KPICard title="Active Districts" value={kpis.districts} icon={MapPin} colorClass="bg-purple-100 text-purple-600" tooltip="Unique districts matching criteria" />
            <KPICard title="Data Points" value={kpis.records} icon={Database} colorClass="bg-slate-100 text-slate-600" tooltip="Historical season records matched" />
          </div>

          {/* ROW 2: Main Yield Trend + Rainfall Trend */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0 h-[400px]">
            <YieldTrendChart data={filteredData} />
            <RainfallTrendChart data={filteredData} />
          </div>

          {/* ROW 3: Sri Lanka Map (Link) + District Ranking */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0 h-[450px]">
            <div className="lg:col-span-1 flex flex-col gap-4">
              <div className="bg-gradient-to-br from-primary to-blue-600 text-white p-6 rounded-xl shadow-sm flex flex-col justify-center items-center h-full text-center group">
                <MapPin size={48} className="mb-4 opacity-80 group-hover:opacity-100 transition-opacity group-hover:scale-110 duration-300" />
                <h3 className="text-2xl font-bold mb-2">Geospatial Intelligence</h3>
                <p className="text-white/80 mb-6 px-4 text-sm">Dive deep into our interactive Sri Lankan map to view choropleth overlays of yield, rainfall, and district comparisons.</p>
                <Link to="/explore/map" className="bg-white text-primary font-bold px-6 py-2.5 rounded-lg hover:bg-slate-50 transition-colors w-full shadow-sm">
                  Open Interactive Map
                </Link>
              </div>
            </div>
            <div className="lg:col-span-2 min-w-0">
              <DistrictRanking data={filteredData} />
            </div>
          </div>

          {/* ROW 4: Rainfall vs Yield + Climate Index */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0 h-[400px]">
            <YieldRainfallScatter data={filteredData} />
            <ClimateIndexChart data={filteredData} />
          </div>

          {/* ROW 5: Heatmap + Correlation Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0 h-[450px]">
            <DistrictHeatmap data={filteredData} />
            <CorrelationMatrix data={filteredData} />
          </div>

          {/* ROW 6: Anomaly + Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0 h-[400px]">
            <AnomalyChart data={filteredData} />
            <DistributionChart data={filteredData} />
          </div>

          {/* Note row */}
          <div className="bg-amber-50 border-l-4 border-amber-500 text-amber-900 p-4 rounded-r-lg text-sm font-medium">
            <strong>Analytical Correctness:</strong> These visuals accurately represent strictly the observational historical data retrieved from the backend endpoints. Trend lines are excluded from scattered non-parametric distributions unless statistically causal. 
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
