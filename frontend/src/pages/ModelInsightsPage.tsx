import React from 'react';
import { Brain, SearchCode, AlertTriangle, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useModelInsights, useModelComparison } from '../hooks/useQueries';

const ModelInsightsPage: React.FC = () => {
  const { data, isLoading, isError } = useModelInsights();
  const { data: compData, isLoading: isCompLoading, isError: isCompError } = useModelComparison();

  const modelMetrics = compData ? compData.models.map(m => ({
    name: m.model,
    cv_rmse: m.cv_mean_rmse,
    r2: m.r2,
    color: m.model === compData.best_cv_model ? '#10b981' : '#cbd5e1'
  })).sort((a, b) => b.cv_rmse - a.cv_rmse) : [];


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

        {(isError || isCompError) && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg flex gap-3 items-center mb-6">
            <AlertTriangle size={20} />
            Failed to load model insights or comparison data.
          </div>
        )}

        {(isLoading || isCompLoading) && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Loader2 size={32} className="animate-spin mb-4" />
            <p>Loading model metrics...</p>
          </div>
        )}

        {!(isLoading || isCompLoading) && !(isError || isCompError) && data && compData && (

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div className="space-y-4">
            <h3 className="font-semibold text-lg border-b border-border pb-2">Model Selection (CV RMSE)</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Models are evaluated strictly on their Cross-Validation Root Mean Squared Error (CV RMSE) over the 1981–2015 training period. Lower is better.
            </p>
            
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modelMetrics} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <defs>
                    <linearGradient id="bestModel" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.9}/>
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0.4}/>
                    </linearGradient>
                    <linearGradient id="otherModel" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.6}/>
                      <stop offset="95%" stopColor="#cbd5e1" stopOpacity={0.3}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.3} />
                  <XAxis type="number" domain={[400, 1000]} tickFormatter={val => val.toFixed(0)} />
                  <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 12 }} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
                  <Bar dataKey="cv_rmse" name="CV Mean RMSE (kg/ha)" radius={[0, 4, 4, 0]}>
                    {modelMetrics.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color === '#10b981' ? 'url(#bestModel)' : 'url(#otherModel)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg border-b border-border pb-2 mb-4">Final Production Decision</h3>
              <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-xl">
                <div className="flex items-center gap-3 text-emerald-800 mb-2">
                  <Brain size={24} />
                  <h4 className="font-bold text-lg">{compData.production_decision}</h4>
                </div>
                <p className="text-sm text-emerald-900/80 mb-4 mt-2">
                  While <strong>{compData.best_cv_model}</strong> had the lowest CV RMSE and <strong>{compData.best_test_model}</strong> had the lowest Test RMSE, the improvement was extremely marginal. {compData.statistical_justification}
                </p>
                <ul className="space-y-2 mt-4 text-emerald-900/80 text-sm">
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1">
                    <span>Best CV Performer</span> <span className="font-bold text-slate-700">{compData.best_cv_model}</span>
                  </li>
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1">
                    <span>Best Test Performer</span> <span className="font-bold text-slate-700">{compData.best_test_model}</span>
                  </li>
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1">
                    <span>Current Production Model</span> <span className="font-bold text-emerald-700">{compData.production_model}</span>
                  </li>
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1 mt-2">
                    <span>Production Test R²</span> <span className="font-bold">{data.test_r2}</span>
                  </li>
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1">
                    <span>Production Test RMSE</span> <span className="font-bold">{data.test_rmse} kg/ha</span>
                  </li>
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1">
                    <span>Production Test MAE</span> <span className="font-bold">{data.test_mae} kg/ha</span>
                  </li>
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1">
                    <span>Production Test MAPE</span> <span className="font-bold">{data.test_mape}%</span>
                  </li>
                  <li className="flex justify-between pb-1">
                    <span>Cross-Validation</span> <span className="font-medium text-xs">{data.validation_strategy}</span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg border-b border-border pb-2 mb-2">Feature Importance (XGBoost)</h3>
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
