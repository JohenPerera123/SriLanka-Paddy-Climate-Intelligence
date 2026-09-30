import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ReferenceLine, Bar, Cell, ScatterChart, ZAxis, Scatter } from 'recharts';
import type { HistoryRecord } from '../../api/client';
import { VisualizationCard } from './VisualizationCard';
import { Grid, Network } from 'lucide-react';

interface ChartProps {
  data: HistoryRecord[];
}

// Calculate Pearson Correlation
const calcCorrelation = (x: number[], y: number[]) => {
  if (x.length !== y.length || x.length === 0) return 0;
  const n = x.length;
  const sum_x = x.reduce((a, b) => a + b, 0);
  const sum_y = y.reduce((a, b) => a + b, 0);
  const sum_xy = x.reduce((a, b, i) => a + (b * y[i]), 0);
  const sum_x2 = x.reduce((a, b) => a + b * b, 0);
  const sum_y2 = y.reduce((a, b) => a + b * b, 0);

  const num = (n * sum_xy) - (sum_x * sum_y);
  const den = Math.sqrt((n * sum_x2 - sum_x * sum_x) * (n * sum_y2 - sum_y * sum_y));
  if (den === 0) return 0;
  return num / den;
};

export const CorrelationMatrix: React.FC<ChartProps> = ({ data }) => {
  const matrixData = useMemo(() => {
    // We want correlation between Yield, Rainfall, ONI, DMI
    const vars: { [key: string]: number[] } = {
      Yield: [],
      Rainfall: [],
      ONI: [],
      DMI: []
    };

    // Filter out rows missing any of these to make correlation valid
    data.forEach(d => {
      if (d.yield_kg_per_ha !== null && d.rainfall_mm !== null && d.oni_mean !== null && d.dmi_mean !== null) {
        vars.Yield.push(d.yield_kg_per_ha);
        vars.Rainfall.push(d.rainfall_mm);
        vars.ONI.push(d.oni_mean);
        vars.DMI.push(d.dmi_mean);
      }
    });

    const keys = Object.keys(vars);
    const matrix: any[] = [];

    for (let i = 0; i < keys.length; i++) {
      const row: any = { variable: keys[i] };
      for (let j = 0; j < keys.length; j++) {
        row[keys[j]] = calcCorrelation(vars[keys[i]], vars[keys[j]]);
      }
      matrix.push(row);
    }
    return { matrix, keys };
  }, [data]);

  const getColor = (val: any) => {
    // red for negative, blue for positive
    if (val === 1) return 'bg-slate-800 text-white';
    if (val > 0.5) return 'bg-blue-600 text-white';
    if (val > 0.2) return 'bg-blue-300 text-slate-800';
    if (val > 0) return 'bg-blue-100 text-slate-800';
    if (val < -0.5) return 'bg-rose-600 text-white';
    if (val < -0.2) return 'bg-rose-300 text-slate-800';
    if (val < 0) return 'bg-rose-100 text-slate-800';
    return 'bg-slate-50 text-slate-400';
  };

  const columns = [
    { key: 'variable', label: 'Variable' },
    ...matrixData.keys.map(k => ({ key: k, label: k, format: (v: number) => v.toFixed(2) }))
  ];

  return (
    <VisualizationCard title="Correlation Matrix" icon={<Network />} data={matrixData.matrix} columns={columns}>
      <div className="w-full h-full flex flex-col overflow-auto">
        <div className="grid grid-cols-5 gap-1 min-w-[400px]">
          <div className="p-2 font-bold text-slate-500 text-sm flex items-center justify-center">Var</div>
          {matrixData.keys.map(k => <div key={k} className="p-2 font-bold text-slate-700 text-center text-sm">{k}</div>)}

          {matrixData.matrix.map((row) => (
            <React.Fragment key={row.variable}>
              <div className="p-2 font-bold text-slate-700 flex items-center justify-end text-sm pr-4">{row.variable}</div>
              {matrixData.keys.map(k => (
                <div key={`${row.variable}-${k}`} className={`p-3 m-0.5 rounded flex items-center justify-center text-sm font-semibold transition-colors ${getColor(row[k])}`}>
                  {row[k].toFixed(2)}
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
    </VisualizationCard>
  );
};

export const DistrictHeatmap: React.FC<ChartProps> = ({ data }) => {
  const heatmap = useMemo(() => {
    // X = Years, Y = Districts
    const yearSet = new Set<number>();
    const distSet = new Set<string>();

    const valueMap = new Map<string, number>(); // key: dist_year
    let maxYield = 0;

    data.forEach(d => {
      if (d.yield_kg_per_ha !== null) {
        yearSet.add(d.year);
        distSet.add(d.district);
        valueMap.set(`${d.district}_${d.year}`, d.yield_kg_per_ha);
        if (d.yield_kg_per_ha > maxYield) maxYield = d.yield_kg_per_ha;
      }
    });

    const years = Array.from(yearSet).sort((a, b) => a - b);
    const districts = Array.from(distSet).sort();

    return { years, districts, valueMap, maxYield };
  }, [data]);

  const [hoverData, setHoverData] = useState<{ dist: string, year: number, val: number } | null>(null);

  return (
    <VisualizationCard title="District Yield Heatmap" icon={<Grid />}>
      <div className="absolute inset-0 overflow-auto border border-border rounded-lg bg-card scroll-smooth">
        <div style={{ minWidth: `${Math.max(heatmap.years.length * 20 + 100, 600)}px` }} className="relative min-h-max">

          <div className="flex sticky top-0 z-20 bg-card/95 backdrop-blur border-b border-border pt-6 pb-2">
            <div className="w-24 shrink-0 sticky left-0 z-30 bg-card/95"></div>
            {heatmap.years.map(y => (
              <div key={y} className="flex-1 text-[10px] text-slate-500 font-bold -rotate-45 origin-bottom-left h-6 flex items-end justify-center">
                {y}
              </div>
            ))}
          </div>

          <div className="flex-1 pb-4 pt-2">
            {heatmap.districts.map(dist => (
              <div key={dist} className="flex h-5 items-center mt-1">
                <div className="w-24 shrink-0 text-xs font-semibold text-slate-700 dark:text-slate-800 truncate pr-3 text-right sticky left-0 z-10 bg-card shadow-[2px_0_4px_rgba(0,0,0,0.02)]">
                  {dist}
                </div>
                {heatmap.years.map(year => {
                  const val = heatmap.valueMap.get(`${dist}_${year}`);
                  const intensity = val ? Math.max(0.1, val / heatmap.maxYield) : 0;
                  return (
                    <div
                      key={year}
                      className={`flex-1 mx-[1px] h-4 rounded-[2px] transition-all hover:opacity-75 hover:scale-110 cursor-crosshair ${val ? 'bg-emerald-500' : 'bg-slate-100 dark:bg-slate-800'}`}
                      style={{ opacity: val ? intensity : 1 }}
                      onMouseEnter={() => val && setHoverData({ dist, year, val })}
                      onMouseLeave={() => setHoverData(null)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {hoverData && (
          <div className="fixed top-1/4 right-8 bg-slate-900 text-white p-4 rounded-xl shadow-2xl pointer-events-none z-50 text-sm border border-slate-700 animate-in fade-in zoom-in-95">
            <p className="font-bold border-b border-slate-700 pb-2 mb-2 text-slate-200 flex justify-between gap-4">
              <span>{hoverData.dist}</span>
              <span className="text-slate-400">{hoverData.year}</span>
            </p>
            <p className="text-slate-300">Yield: <span className="font-bold text-emerald-400 text-lg ml-1">{hoverData.val.toFixed(0)} <span className="text-sm font-normal">kg/ha</span></span></p>
          </div>
        )}
      </div>
    </VisualizationCard>
  );
};

export const AnomalyChart: React.FC<ChartProps> = ({ data }) => {
  const anomalyData = useMemo(() => {
    let totalYield = 0, count = 0;
    data.forEach(d => {
      if (d.yield_kg_per_ha !== null) {
        totalYield += d.yield_kg_per_ha;
        count++;
      }
    });
    const baseline = count > 0 ? totalYield / count : 0;

    const yearMap = new Map<number, { sum: number, count: number }>();
    data.forEach(d => {
      if (d.yield_kg_per_ha !== null) {
        const curr = yearMap.get(d.year) || { sum: 0, count: 0 };
        yearMap.set(d.year, { sum: curr.sum + d.yield_kg_per_ha, count: curr.count + 1 });
      }
    });

    return Array.from(yearMap.entries())
      .map(([year, val]) => ({
        year,
        anomaly: (val.sum / val.count) - baseline,
        actual: val.sum / val.count
      }))
      .sort((a, b) => a.year - b.year);
  }, [data]);

  const columns = [
    { key: 'year', label: 'Year' },
    { key: 'anomaly', label: 'Yield Anomaly (kg/ha)', format: (v: number) => v.toFixed(0) },
    { key: 'actual', label: 'Actual Yield (kg/ha)', format: (v: number) => v.toFixed(0) }
  ];

  return (
    <VisualizationCard title="Yield Anomaly (vs Historical Baseline)" icon={<Grid />} data={anomalyData} columns={columns}>
      <div className="w-full h-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={anomalyData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
            <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis width={60} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={v => v.toLocaleString()} label={{ value: 'Anomaly (kg/ha)', angle: -90, position: 'insideLeft', offset: 0, fill: '#64748b' }} />
            <Tooltip formatter={(val: any) => [Number(val).toFixed(0), 'Anomaly']} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <ReferenceLine y={0} stroke="#cbd5e1" strokeDasharray="3 3" />
            <Bar dataKey="anomaly" radius={[2, 2, 0, 0]}>
              {anomalyData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.anomaly > 0 ? '#059669' : '#e11d48'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </VisualizationCard>
  );
};

export const DistributionChart: React.FC<ChartProps> = ({ data }) => {
  const distData = useMemo(() => {
    return data.filter(d => d.yield_kg_per_ha !== null).map(d => ({
      x: d.season,
      y: d.yield_kg_per_ha,
      z: 1,
      name: `${d.district} (${d.year})`
    }));
  }, [data]);

  const columns = [
    { key: 'name', label: 'Record' },
    { key: 'x', label: 'Season' },
    { key: 'y', label: 'Yield (kg/ha)', format: (v: number) => v.toFixed(0) }
  ];

  return (
    <VisualizationCard title="Maha vs Yala Distribution" icon={<Network />} data={distData} columns={columns}>
      <div className="w-full h-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
            <XAxis dataKey="x" type="category" name="Season" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis width={60} dataKey="y" type="number" name="Yield" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={v => v.toLocaleString()} label={{ value: 'Yield (kg/ha)', angle: -90, position: 'insideLeft', offset: 0, fill: '#64748b' }} />
            <ZAxis type="number" dataKey="z" range={[40, 40]} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} formatter={(val: any, name: any) => [Number(val).toLocaleString(), name]} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Scatter data={distData} fill="#0ea5e9" opacity={0.3} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </VisualizationCard>
  );
};
