import React from 'react';
import { Brain, SearchCode, AlertTriangle, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useModelInsights } from '../hooks/useQueries';

const ModelInsightsPage: React.FC = () => {
  const { data, isLoading, isError } = useModelInsights();

  const modelMetrics = data ? [
    { name: data.model, r2: data.test_r2, color: '#10b981' },
  ] : [];

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Model Insights</h1>
        <p className="text-muted-foreground">Architectural overview and verified performance metrics of the Predictive Engine.</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
            <SearchCode size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold">Historical Performance (2016–2024)</h2>
            <p className="text-sm text-muted-foreground">Verified on chronological hold-out test set.</p>
          </div>
        </div>

        {isError && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg flex gap-3 items-center mb-6">
            <AlertTriangle size={20} />
            Failed to load model insights data.
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Loader2 size={32} className="animate-spin mb-4" />
            <p>Loading model metrics...</p>
          </div>
        )}

        {!isLoading && !isError && data && (

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg border-b border-border pb-2">Algorithm Comparison (R² Score)</h3>
            <p className="text-sm text-muted-foreground mb-4">
              The R² score indicates how much variance in paddy yield is explained by the climate and seasonal inputs. 
              XGBoost demonstrated the highest generalization capability on the chronological hold-out set without peeking into the future.
            </p>
            
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modelMetrics} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.3} />
                  <XAxis type="number" domain={[-0.4, 0.6]} tickFormatter={val => val.toFixed(1)} />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12 }} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
                  <Bar dataKey="r2" name="Test R² Score" radius={[0, 4, 4, 0]}>
                    {modelMetrics.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg border-b border-border pb-2 mb-4">Selected Production Model</h3>
              <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-xl">
                <div className="flex items-center gap-3 text-emerald-800 mb-2">
                  <Brain size={24} />
                  <h4 className="font-bold text-lg">Extreme Gradient Boosting (XGBoost)</h4>
                </div>
                <ul className="space-y-2 mt-4 text-emerald-900/80">
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1">
                    <span>Test R² Score</span> <span className="font-bold">{data.test_r2}</span>
                  </li>
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1">
                    <span>Test RMSE</span> <span className="font-bold">{data.test_rmse} kg/ha</span>
                  </li>
                  <li className="flex justify-between pb-1">
                    <span>Cross-Validation</span> <span className="font-medium text-sm">{data.validation_strategy}</span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg border-b border-border pb-2 mb-2">Feature Importance</h3>
              <div className="text-sm text-muted-foreground leading-relaxed space-y-3">
                <p>Post-hoc explainability methods (SHAP) reveal the top features influencing the model's predictions:</p>
                <ul className="list-disc list-inside">
                  {data.top_features_shap.map((feature, idx) => (
                    <li key={idx}><strong>{feature}</strong></li>
                  ))}
                </ul>
                <p>{data.note}</p>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default ModelInsightsPage;
