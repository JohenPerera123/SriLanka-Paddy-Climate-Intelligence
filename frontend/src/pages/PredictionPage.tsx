import React, { useState } from 'react';
import { AlertCircle, ChevronRight, Sprout } from 'lucide-react';

const PredictionPage: React.FC = () => {
  const [formData, setFormData] = useState({
    district: 'Colombo',
    year: 2024,
    season: 'Maha',
    rainfall_mm: 500.0,
    oni_mean: 0.2,
    dmi_mean: 0.1
  });
  const [prediction, setPrediction] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const districts = ["Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo", "Galle", "Gampaha", "Hambantota", "Jaffna", "Kalutara", "Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar", "Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya", "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya"];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'district' || name === 'season' ? value : Number(value)
    }));
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          oni_std: 0.2, oni_min: -0.5, oni_max: 0.5,
          dmi_std: 0.2, dmi_min: -0.5, dmi_max: 0.5
        })
      });
      
      if (!response.ok) {
        throw new Error('Prediction service unavailable or failed.');
      }
      
      const data = await response.json();
      setPrediction(data.predicted_yield);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Yield Prediction Engine</h1>
        <p className="text-muted-foreground">Estimate future paddy yields using historical machine learning baselines and climate forecasts.</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-4 flex gap-3">
        <AlertCircle className="shrink-0 mt-0.5" size={20} />
        <div className="text-sm">
          <p className="font-semibold mb-1">Important Distinction</p>
          <p>This model predicts <strong>historical climate-expected yield</strong>. It does not independently forecast future climate indices. The Rainfall, ONI, and DMI inputs below should be sourced from official meteorological forecasts (e.g., NOAA) if predicting future seasons.</p>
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
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {districts.map(d => <option key={d} value={d}>{d}</option>)}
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
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">Climate Inputs</h3>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium flex justify-between">
                    Seasonal Rainfall (mm)
                    <span className="text-xs text-muted-foreground font-normal">Example Value</span>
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
                      <span className="text-xs text-muted-foreground font-normal">Ex.</span>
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
                      <span className="text-xs text-muted-foreground font-normal">Ex.</span>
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
              disabled={loading}
              className="w-full mt-6 bg-primary text-primary-foreground py-2.5 rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Processing Model...' : 'Predict Paddy Yield'} <ChevronRight size={18} />
            </button>
          </form>
        </div>

        {/* Results */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-center items-center text-center">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg w-full mb-4 text-sm text-left">
              <strong>Error:</strong> {error}
            </div>
          )}

          {!prediction && !loading && !error && (
            <div className="text-muted-foreground">
              <Sprout size={48} className="mx-auto mb-4 opacity-20" />
              <p>Enter parameters and click Predict to see the model's estimated yield.</p>
            </div>
          )}

          {loading && (
            <div className="text-primary animate-pulse">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="font-medium">Running XGBoost Inference...</p>
            </div>
          )}

          {prediction !== null && !loading && !error && (
            <div className="w-full animate-in fade-in zoom-in duration-300">
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">Predicted Yield</h3>
              <div className="text-5xl font-extrabold text-primary mb-2">
                {prediction.toLocaleString('en-US', { maximumFractionDigits: 1 })} <span className="text-2xl text-muted-foreground font-medium">kg/ha</span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                For {formData.district} ({formData.season} {formData.year})
              </p>
              
              <div className="bg-slate-50 border border-border rounded-lg p-4 text-left text-sm">
                <p className="font-semibold mb-2">Model Information</p>
                <ul className="space-y-1 text-muted-foreground">
                  <li><strong>Architecture:</strong> XGBoost Regressor</li>
                  <li><strong>R² (Test):</strong> 0.4748</li>
                  <li><strong>RMSE (Test):</strong> 661.89 kg/ha</li>
                </ul>
                <p className="mt-3 text-xs opacity-70">
                  Disclaimer: This prediction represents a model-based estimate based on the supplied inputs and historical training patterns. It is not a guaranteed outcome and cannot predict unobserved socioeconomic shocks.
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
