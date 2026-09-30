import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
    isPositiveGood?: boolean;
  };
  tooltip?: string;
  colorClass?: string;
}

export const KPICard: React.FC<KPICardProps> = ({ title, value, unit, icon: Icon, trend, tooltip, colorClass = "text-primary bg-primary/10" }) => {
  return (
    <div className="bg-card border border-border shadow-sm rounded-xl p-5 hover:shadow-md transition-shadow relative group">
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{title}</h4>
        <div className={`p-2 rounded-lg ${colorClass}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="flex items-baseline gap-1">
        <p className="text-3xl font-black text-slate-800 dark:text-slate-900">{value}</p>
        {unit && <span className="text-sm font-bold text-slate-400">{unit}</span>}
      </div>

      {trend && (
        <div className="mt-3 text-xs font-medium">
          <span className={`inline-flex items-center gap-1 ${trend.value > 0 ? (trend.isPositiveGood !== false ? 'text-emerald-600' : 'text-rose-600') : (trend.value < 0 ? (trend.isPositiveGood !== false ? 'text-rose-600' : 'text-emerald-600') : 'text-slate-500')}`}>
            {trend.value > 0 ? '↑' : trend.value < 0 ? '↓' : '→'} {Math.abs(trend.value)}%
          </span>
          <span className="text-slate-400 ml-1">{trend.label}</span>
        </div>
      )}

      {tooltip && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
          {tooltip}
        </div>
      )}
    </div>
  );
};
