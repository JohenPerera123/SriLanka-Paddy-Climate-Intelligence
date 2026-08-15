import React, { useState } from 'react';
import { AlertCircle, ChevronRight, Sprout, Loader2 } from 'lucide-react';
import { useDistricts, usePredictYield } from '../hooks/useQueries';

const PredictionPage: React.FC = () => {
  const { data: districtData, isLoading: districtsLoading } = useDistricts();
  const predictMutation = usePredictYield();

  const [formData, setFormData] = useState({
    district: 'Colombo',
    year: 2024,
    season: 'Maha',
    rainfall_mm: 500.0,
    oni_mean: 0.2,
    dmi_mean: 0.1
  });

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

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Yield Prediction Engine</h1>
        <p className="text-muted-foreground">Estimate expected paddy yields based on historical baselines and simulated climate inputs.</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-4 flex gap-3">
        <AlertCircle className="shrink-0 mt-0.5" size={20} />
        <div className="text-sm">
          <p className="font-semibold mb-1">Important Distinction</p>
          <p>This model mathematically predicts <strong>climate-expected yield</strong>. It does not independently forecast future weather patterns. The Rainfall, ONI, and DMI inputs below are currently <em>sample placeholders</em>. For true future predictions, these must be replaced with official meteorological forecasts (e.g., NOAA).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Form */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Sprout className="text-green-600" /> Input Parameters
          </h2>
          <form onSubmit={handlePredict} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">District</label>
                <select 
                  name="district" 
                  value={formData.district} 
                  onChange={handleChange}
                  disabled={districtsLoading}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50"
                >
                  {districtsLoading ? (
                    <option>Loading...</option>
                  ) : (
                    districtData?.districts.map(d => <option key={d} value={d}>{d}</option>)
                  )}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Season</label>
                <select 
                  name="season" 
                  value={formData.season} 
                  onChange={handleChange}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="Maha">Maha</option>
                  <option value="Yala">Yala</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Year</label>
              <input 
                type="number" 
                name="year" 
                value={formData.year} 
                onChange={handleChange}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>

            <div className="pt-4 border-t border-border mt-4">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider flex items-center gap-2">
                Climate Inputs <span className="text-xs font-normal lowercase bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">sample values</span>
              </h3>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium flex justify-between">
                    Seasonal Rainfall (mm)
                  </label>
                  <input 
                    type="number" 
                    step="0.1"
                    name="rainfall_mm" 
                    value={formData.rainfall_mm} 
                    onChange={handleChange}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium flex justify-between">
                      ONI (Mean)
                    </label>
                    <input 
                      type="number" 
                      step="0.01"
                      name="oni_mean" 
                      value={formData.oni_mean} 
                      onChange={handleChange}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium flex justify-between">
                      DMI (Mean)
                    </label>
                    <input 
                      type="number" 
                      step="0.01"
                      name="dmi_mean" 
                      value={formData.dmi_mean} 
                      onChange={handleChange}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={predictMutation.isPending || districtsLoading}
              className="w-full mt-6 bg-primary text-primary-foreground py-2.5 rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {predictMutation.isPending ? (
                <><Loader2 size={18} className="animate-spin" /> Processing...</>
              ) : (
                <>Predict Paddy Yield <ChevronRight size={18} /></>
              )}
            </button>
          </form>
        </div>

        {/* Results */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-center items-center text-center">
          {predictMutation.isError && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg w-full mb-4 text-sm text-left border border-red-200">
              <strong>Prediction Error:</strong> {predictMutation.error instanceof Error ? predictMutation.error.message : 'Unknown error occurred.'}
            </div>
          )}

          {!predictMutation.data && !predictMutation.isPending && !predictMutation.isError && (
            <div className="text-muted-foreground animate-in fade-in duration-500">
              <Sprout size={48} className="mx-auto mb-4 opacity-20" />
              <p>Enter parameters and click Predict to see the model's estimated yield.</p>
            </div>
          )}

          {predictMutation.isPending && (
            <div className="text-primary animate-in fade-in duration-300">
              <Loader2 size={48} className="animate-spin mx-auto mb-4 opacity-50" />
              <p className="font-medium">Running XGBoost Inference...</p>
            </div>
          )}

          {predictMutation.isSuccess && predictMutation.data && (
            <div className="w-full animate-in zoom-in-95 fade-in duration-300">
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">Predicted Yield</h3>
              <div className="text-5xl font-extrabold text-primary mb-2">
                {predictMutation.data.predicted_yield.toLocaleString('en-US', { maximumFractionDigits: 1 })} 
                <span className="text-2xl text-muted-foreground font-medium ml-1">kg/ha</span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                For {predictMutation.data.district} ({predictMutation.data.season} {predictMutation.data.year})
              </p>
              
              <div className="bg-slate-50 border border-border rounded-lg p-4 text-left text-sm">
                <p className="font-semibold mb-2">Model Information</p>
                <ul className="space-y-1 text-muted-foreground">
                  <li><strong>Architecture:</strong> XGBoost Regressor</li>
                  <li><strong>R² (Test):</strong> 0.4748</li>
                  <li><strong>RMSE (Test):</strong> 661.89 kg/ha</li>
                </ul>
                <p className="mt-3 text-xs opacity-70">
                  Disclaimer: This prediction represents a model-based estimate based on historical patterns and the inputs provided. It does not account for future socio-economic shocks and is not a guaranteed outcome.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictionPage;
