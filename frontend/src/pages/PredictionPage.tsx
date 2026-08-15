import React, { useState, useEffect } from 'react';
import { AlertCircle, ChevronRight, Sprout, Loader2, BrainCircuit, Droplets, Wind, CloudRain } from 'lucide-react';
import { useDistricts, usePredictYield, useModelInsights } from '../hooks/useQueries';

const PredictionPage: React.FC = () => {
  const { data: districtData, isLoading: districtsLoading } = useDistricts();
  const { data: insightsData } = useModelInsights();
  const predictMutation = usePredictYield();

  const [formData, setFormData] = useState({
    district: 'Colombo',
    year: 2024,
    season: 'Maha',
    rainfall_mm: 500.0,
    oni_mean: 0.2,
    dmi_mean: 0.1
  });

  const [loadingText, setLoadingText] = useState('Initializing pipeline...');

  // Cycle loading text
  useEffect(() => {
    if (!predictMutation.isPending) return;
    const texts = [
      'Analyzing climate conditions...',
      'Running XGBoost inference...',
      'Generating yield estimate...'
    ];
    let i = 0;
    setLoadingText(texts[0]);
    const interval = setInterval(() => {
      i = (i + 1) % texts.length;
      setLoadingText(texts[i]);
    }, 800);
    return () => clearInterval(interval);
  }, [predictMutation.isPending]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'district' || name === 'season' ? value : Number(value)
    }));
  };

  const handlePredict = (e: React.FormEvent) => {
    e.preventDefault();
    predictMutation.mutate(formData);
  };

  const currentYear = new Date().getFullYear();
  const isFutureScenario = formData.year > currentYear;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-border mb-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-foreground flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl text-primary"><Sprout size={28} /></div>
            Yield Prediction Engine
          </h1>
          <p className="text-muted-foreground text-lg">Estimate expected paddy yields based on historical baselines and simulated macro-climate conditions.</p>
        </div>
      </div>

      <div className="bg-amber-50/80 border-l-4 border-l-amber-500 border-y border-r border-amber-200/60 text-amber-900 rounded-r-xl p-5 flex gap-4 shadow-sm backdrop-blur-sm">
        <AlertCircle className="shrink-0 mt-0.5 text-amber-600" size={24} />
        <div className="text-sm">
          <p className="font-bold mb-1 text-amber-800 text-base tracking-wide">Analytical Distinction</p>
          <p className="leading-relaxed opacity-90">This model mathematically predicts <strong>climate-expected yield</strong>. It does not independently forecast future weather patterns. The inputs below are evaluated against historical benchmarks. For true future predictions, you must enter forecasted meteorological parameters.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 min-w-0">
        {/* Form */}
        <div className="lg:col-span-5 bg-white border border-border rounded-2xl p-6 shadow-xl shadow-slate-200/40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-slate-100 pb-4 text-slate-800 relative z-10">
            <Sprout className="text-primary" size={20} /> Configuration Parameters
          </h2>
          <form onSubmit={handlePredict} className="space-y-5 relative z-10">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">District</label>
                <select 
                  name="district" 
                  value={formData.district} 
                  onChange={handleChange}
                  disabled={districtsLoading}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary disabled:opacity-50 cursor-pointer"
                >
                  {districtsLoading ? (
                    <option>Loading...</option>
                  ) : (
                    districtData?.districts.map(d => <option key={d} value={d}>{d}</option>)
                  )}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Season</label>
                <select 
                  name="season" 
                  value={formData.season} 
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary cursor-pointer"
                >
                  <option value="Maha">Maha</option>
                  <option value="Yala">Yala</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5 relative group">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                Target Year
                {isFutureScenario && (
                  <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded flex items-center gap-1 animate-in fade-in">
                    <BrainCircuit size={10} /> Future Scenario
                  </span>
                )}
              </label>
              <input 
                type="number" 
                name="year" 
                value={formData.year} 
                onChange={handleChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm font-bold shadow-sm transition-all focus:outline-none focus:ring-2 ${isFutureScenario ? 'bg-indigo-50/50 border-indigo-200 text-indigo-900 focus:ring-indigo-500 focus:border-indigo-500' : 'bg-slate-50/50 border-slate-200 text-slate-800 hover:bg-slate-50 focus:ring-primary/50 focus:border-primary'}`}
              />
            </div>

            <div className="pt-6 border-t border-slate-100 mt-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Wind size={14} className="text-blue-400" /> Macro-Climate Variables
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Seasonal Rainfall (mm)
                  </label>
                  <div className="relative">
                    <input 
                      type="number" 
                      step="0.1"
                      name="rainfall_mm" 
                      value={formData.rainfall_mm} 
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-3 pl-10 text-sm font-semibold text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                    />
                    <Droplets size={16} className="absolute left-3.5 top-3.5 text-blue-400" />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider group relative cursor-help">
                      ONI (Mean)
                    </label>
                    <input 
                      type="number" 
                      step="0.01"
                      name="oni_mean" 
                      value={formData.oni_mean} 
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider cursor-help">
                      DMI (Mean)
                    </label>
                    <input 
                      type="number" 
                      step="0.01"
                      name="dmi_mean" 
                      value={formData.dmi_mean} 
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={predictMutation.isPending || districtsLoading}
              className="w-full mt-8 bg-gradient-to-r from-primary to-emerald-700 text-white py-3.5 rounded-xl font-black tracking-wide hover:from-emerald-700 hover:to-emerald-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:translate-y-0 disabled:shadow-none disabled:cursor-not-allowed group"
            >
              {predictMutation.isPending ? (
                <><Loader2 size={20} className="animate-spin" /> Processing...</>
              ) : (
                <>Run AI Pipeline <ChevronRight size={20} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>
        </div>

        {/* Results */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl flex flex-col justify-center items-center text-center relative overflow-hidden min-h-[450px]">
          {/* Background pattern & glows */}
          <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
          <div className="absolute -top-32 -left-32 w-64 h-64 bg-primary/20 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
          
          <div className="relative z-10 w-full h-full flex flex-col justify-center items-center">
            {predictMutation.isError && (
              <div className="bg-red-500/10 text-red-200 p-6 rounded-2xl w-full text-sm text-left border border-red-500/20 shadow-inner backdrop-blur-md">
                <strong className="flex items-center gap-2 text-lg mb-2 text-red-400"><AlertCircle size={20} /> Pipeline Execution Failed</strong>
                <p className="opacity-90">{predictMutation.error instanceof Error ? predictMutation.error.message : 'Unknown error occurred.'}</p>
              </div>
            )}

            {!predictMutation.data && !predictMutation.isPending && !predictMutation.isError && (
              <div className="text-slate-400 animate-in zoom-in-95 fade-in duration-700 max-w-sm">
                <div className="w-24 h-24 bg-slate-800/50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner border border-slate-700/50">
                  <BrainCircuit size={48} className="text-slate-600" />
                </div>
                <p className="text-lg font-medium text-slate-300">Awaiting Configuration</p>
                <p className="text-sm mt-2 opacity-60">Run the pipeline to generate an estimated yield based on the configured spatial and climatic variables.</p>
              </div>
            )}

            {predictMutation.isPending && (
              <div className="text-emerald-400 animate-in fade-in duration-300 flex flex-col items-center justify-center h-full">
                <div className="relative w-24 h-24 mb-8">
                  <div className="absolute inset-0 border-4 border-emerald-900 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sprout size={32} className="text-primary animate-pulse" />
                  </div>
                </div>
                <p className="font-bold text-xl tracking-tight text-white mb-2">{loadingText}</p>
                <p className="text-sm text-emerald-200/50">Evaluating multi-dimensional climate space</p>
              </div>
            )}

            {predictMutation.isSuccess && predictMutation.data && (
              <div className="w-full animate-in slide-in-from-bottom-8 fade-in duration-700 flex flex-col h-full justify-between">
                <div>
                  <div className="flex flex-wrap justify-center gap-2 mb-6">
                    <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-md font-bold text-xs border border-emerald-500/30">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                      Prediction Success
                    </span>
                    {isFutureScenario && (
                      <span className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-md font-bold text-xs border border-indigo-500/30">
                        <BrainCircuit size={12} />
                        Simulated Future Scenario
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3">Estimated Yield</h3>
                  <div className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white mb-2 tracking-tighter drop-shadow-2xl flex flex-wrap items-baseline justify-center break-words w-full px-2">
                    {predictMutation.data.predicted_yield.toLocaleString('en-US', { maximumFractionDigits: 0 })} 
                    <span className="text-xl sm:text-2xl md:text-3xl text-emerald-500 font-bold ml-2 sm:ml-3 tracking-normal">kg/ha</span>
                  </div>
                  
                  <div className="text-slate-300 font-medium mt-6 mb-8 text-lg">
                    {predictMutation.data.district} <span className="opacity-30 mx-2">|</span> <span className="text-white">{predictMutation.data.season} {predictMutation.data.year}</span>
                  </div>
                </div>
                
                <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-700/50 text-left grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 shadow-xl w-full">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1"><CloudRain size={10} /> Rainfall</p>
                    <p className="font-bold text-slate-200">{formData.rainfall_mm} <span className="text-xs text-slate-500">mm</span></p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">ONI Index</p>
                    <p className="font-bold text-slate-200">{formData.oni_mean}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Model</p>
                    <p className="font-bold text-slate-200 text-sm">{predictMutation.data.model_name || 'XGBoost'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Confidence (R²)</p>
                    <p className="font-bold text-emerald-400">{insightsData?.test_r2 ? (insightsData.test_r2 * 100).toFixed(1) + '%' : 'N/A'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionPage;
