import React, { useState } from 'react';
import { Maximize2, Minimize2, MoreVertical, Table as TableIcon, Download, RotateCcw, BarChart2 } from 'lucide-react';

interface VisualizationCardProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  data?: any[];
  columns?: { key: string; label: string; format?: (val: any) => string }[];
  children: React.ReactNode;
  onReset?: () => void;
  className?: string;
}

export const VisualizationCard: React.FC<VisualizationCardProps> = ({
  title,
  subtitle,
  icon,
  data,
  columns,
  children,
  onReset,
  className = '',
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setShowMenu(false);
  };

  const exportCSV = () => {
    if (!data || !columns) return;
    const headers = columns.map(c => c.label).join(',');
    const rows = data.map(row =>
      columns.map(c => {
        let val = row[c.key];
        if (c.format) val = c.format(val);
        return `"${val ?? ''}"`;
      }).join(',')
    );
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}_export.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  };

  const content = (
    <div className={`bg-card border border-border rounded-xl shadow-sm flex flex-col transition-all duration-300 ${isFullscreen ? 'fixed inset-4 z-50 p-6' : 'p-5 w-full h-full ' + className}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          {icon && <div className="p-2 bg-primary/10 text-primary rounded-lg">{icon}</div>}
          <div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-900">{title}</h3>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2 relative">
          <button onClick={toggleFullscreen} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors" title="Toggle Fullscreen">
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>

          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors">
              <MoreVertical size={18} />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-100 dark:border-slate-700 py-1 z-10">
                {data && columns && (
                  <button onClick={exportCSV} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                    <Download size={16} /> Export CSV
                  </button>
                )}
                {onReset && (
                  <button onClick={() => { onReset(); setShowMenu(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                    <RotateCcw size={16} /> Reset View
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 relative">
        <div className="w-full h-full relative">
          {children}
        </div>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <>
        {/* Placeholder in normal flow */}
        <div className={`bg-card border border-border rounded-xl shadow-sm opacity-0 pointer-events-none ${className}`} />
        {/* Fullscreen backdrop */}
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 transition-opacity" onClick={toggleFullscreen} />
        {content}
      </>
    );
  }

  return content;
};
