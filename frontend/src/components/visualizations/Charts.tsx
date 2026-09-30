import React, { useMemo } from 'react';
import { AreaChart, Area, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, ReferenceLine, Legend, Cell } from 'recharts';
import type { HistoryRecord } from '../../api/client';
import { VisualizationCard } from './VisualizationCard';
import { TrendingUp, CloudRain, Droplets, MapPin, Activity } from 'lucide-react';
import { useGlobalFilters } from '../../contexts/FilterContext';

interface ChartProps {
  data: HistoryRecord[];
}

export const YieldTrendChart: React.FC<ChartProps> = ({ data }) => {
  const { updateFilter } = useGlobalFilters();
  const trendData = useMemo(() => {
    const yearMap = new Map<number, { sum: number, count: number }>();
    data.forEach(d => {
      if (d.yield_kg_per_ha) {
        const curr = yearMap.get(d.year) || { sum: 0, count: 0 };
        yearMap.set(d.year, { sum: curr.sum + d.yield_kg_per_ha, count: curr.count + 1 });
      }
    });
    return Array.from(yearMap.entries())
      .map(([year, val]) => ({ year, yield: val.sum / val.count }))
      .sort((a, b) => a.year - b.year);
  }, [data]);

  const columns = [
    { key: 'year', label: 'Year' },
    { key: 'yield', label: 'Avg Yield (kg/ha)', format: (v: number) => v.toFixed(0) }
  ];

  return (
    <VisualizationCard title="Average Yield Trend" icon={<TrendingUp />} data={trendData} columns={columns}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trendData} margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#059669" stopOpacity={0.4}/>
              <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
          <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis width={60} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={v => v.toLocaleString()} label={{ value: 'Yield (kg/ha)', angle: -90, position: 'insideLeft', offset: 0, fill: '#64748b' }} />
          <Tooltip formatter={(val: any) => [Number(val).toFixed(0), 'Avg Yield']} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          <Area type="monotone" dataKey="yield" stroke="#059669" strokeWidth={3} fillOpacity={1} fill="url(#colorYield)" />
        </AreaChart>
      </ResponsiveContainer>
    </VisualizationCard>
  );
};

export const RainfallTrendChart: React.FC<ChartProps> = ({ data }) => {
  const trendData = useMemo(() => {
    const yearMap = new Map<number, { sum: number, count: number }>();
    data.forEach(d => {
      if (d.rainfall_mm !== null) {
        const curr = yearMap.get(d.year) || { sum: 0, count: 0 };
        yearMap.set(d.year, { sum: curr.sum + d.rainfall_mm, count: curr.count + 1 });
      }
    });
    return Array.from(yearMap.entries())
      .map(([year, val]) => ({ year, rainfall: val.sum / val.count }))
      .sort((a, b) => a.year - b.year);
  }, [data]);

  const columns = [
    { key: 'year', label: 'Year' },
    { key: 'rainfall', label: 'Avg Rainfall (mm)', format: (v: number) => v.toFixed(0) }
  ];

  return (
    <VisualizationCard title="Average Rainfall Trend" icon={<CloudRain />} data={trendData} columns={columns}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={trendData} margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0284c7" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.3}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
          <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis width={50} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={v => v.toLocaleString()} label={{ value: 'Rainfall (mm)', angle: -90, position: 'insideLeft', offset: 0, fill: '#64748b' }} />
          <Tooltip formatter={(val: any) => [Number(val).toFixed(0), 'Avg Rainfall']} cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          <Bar dataKey="rainfall" fill="url(#colorRain)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </VisualizationCard>
  );
};

export const YieldRainfallScatter: React.FC<ChartProps> = ({ data }) => {
  const { updateFilter } = useGlobalFilters();
  const scatterData = useMemo(() => {
    return data.filter(d => d.yield_kg_per_ha !== null && d.rainfall_mm !== null).map(d => ({
      x: d.rainfall_mm,
      y: d.yield_kg_per_ha,
      z: 1,
      name: `${d.district} (${d.year} ${d.season})`,
      district: d.district
    }));
  }, [data]);

  const columns = [
    { key: 'name', label: 'Record' },
    { key: 'x', label: 'Rainfall (mm)', format: (v: number) => v.toFixed(0) },
    { key: 'y', label: 'Yield (kg/ha)', format: (v: number) => v.toFixed(0) }
  ];

  return (
    <VisualizationCard title="Rainfall vs Yield Correlation" icon={<Droplets />} data={scatterData} columns={columns}>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
          <XAxis type="number" dataKey="x" name="Rainfall" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} label={{ value: 'Rainfall (mm)', position: 'insideBottom', offset: -5, fill: '#64748b' }} />
          <YAxis width={60} type="number" dataKey="y" name="Yield" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={v => v.toLocaleString()} label={{ value: 'Yield (kg/ha)', angle: -90, position: 'insideLeft', offset: 0, fill: '#64748b' }} />
          <ZAxis type="number" dataKey="z" range={[50, 50]} />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} formatter={(val: any, name: any) => [Number(val).toLocaleString(), name]} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          <Scatter data={scatterData} fill="#6366f1" opacity={0.6} onClick={(e: any) => { if(e?.district) updateFilter('district', e.district); }} className="cursor-pointer hover:opacity-100" />
        </ScatterChart>
      </ResponsiveContainer>
    </VisualizationCard>
  );
};

export const DistrictRanking: React.FC<ChartProps> = ({ data }) => {
  const { updateFilter } = useGlobalFilters();
  const rankingData = useMemo(() => {
    const distMap = new Map<string, { sum: number, count: number }>();
    data.forEach(d => {
      if (d.yield_kg_per_ha !== null) {
        const curr = distMap.get(d.district) || { sum: 0, count: 0 };
        distMap.set(d.district, { sum: curr.sum + d.yield_kg_per_ha, count: curr.count + 1 });
      }
    });
    return Array.from(distMap.entries())
      .map(([district, val]) => ({ district, yield: val.sum / val.count }))
      .sort((a, b) => b.yield - a.yield);
  }, [data]);

  const columns = [
    { key: 'district', label: 'District' },
    { key: 'yield', label: 'Avg Yield (kg/ha)', format: (v: number) => v.toFixed(0) }
  ];

  return (
    <VisualizationCard title="District Yield Ranking" icon={<MapPin />} data={rankingData} columns={columns}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rankingData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.4} />
          <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis dataKey="district" type="category" width={90} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#475569', fontWeight: 500 }} />
          <Tooltip cursor={{ fill: '#f1f5f9' }} formatter={(val: any) => [Number(val).toFixed(0), 'Yield (kg/ha)']} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          <Bar dataKey="yield" fill="#0f766e" radius={[0, 4, 4, 0]} onClick={(e: any) => { if(e?.district) updateFilter('district', e.district); }} className="cursor-pointer hover:opacity-80 transition-opacity" />
        </BarChart>
      </ResponsiveContainer>
    </VisualizationCard>
  );
};

export const ClimateIndexChart: React.FC<ChartProps> = ({ data }) => {
  const trendData = useMemo(() => {
    const yearMap = new Map<number, { oniSum: number, dmiSum: number, count: number }>();
    data.forEach(d => {
      if (d.oni_mean !== null && d.dmi_mean !== null) {
        const curr = yearMap.get(d.year) || { oniSum: 0, dmiSum: 0, count: 0 };
        yearMap.set(d.year, { oniSum: curr.oniSum + d.oni_mean, dmiSum: curr.dmiSum + d.dmi_mean, count: curr.count + 1 });
      }
    });
    return Array.from(yearMap.entries())
      .map(([year, val]) => ({ year, oni: val.oniSum / val.count, dmi: val.dmiSum / val.count }))
      .sort((a, b) => a.year - b.year);
  }, [data]);

  const columns = [
    { key: 'year', label: 'Year' },
    { key: 'oni', label: 'ONI (ENSO)', format: (v: number) => v.toFixed(2) },
    { key: 'dmi', label: 'DMI (IOD)', format: (v: number) => v.toFixed(2) }
  ];

  return (
    <VisualizationCard title="Macro-Climate Indices (ONI & DMI)" icon={<Activity />} data={trendData} columns={columns}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trendData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="cOni" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ea580c" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="cDmi" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
          <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis width={50} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} label={{ value: 'Index Magnitude', angle: -90, position: 'insideLeft', offset: 0, fill: '#64748b' }} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
          <ReferenceLine y={0.5} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'right', value: 'El Niño', fill: '#ef4444', fontSize: 10 }} />
          <ReferenceLine y={-0.5} stroke="#3b82f6" strokeDasharray="3 3" label={{ position: 'right', value: 'La Niña', fill: '#3b82f6', fontSize: 10 }} />
          <Area type="monotone" dataKey="oni" name="ONI (ENSO)" stroke="#ea580c" fillOpacity={1} fill="url(#cOni)" strokeWidth={2} />
          <Area type="monotone" dataKey="dmi" name="DMI (IOD)" stroke="#8b5cf6" fillOpacity={1} fill="url(#cDmi)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </VisualizationCard>
  );
};
