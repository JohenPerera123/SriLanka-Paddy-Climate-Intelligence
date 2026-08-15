import React from 'react';
import { Brain, SearchCode } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ModelInsightsPage: React.FC = () => {
  // Static verified metrics from Phase 4
  const modelMetrics = [
    { name: 'Baseline (Mean)', r2: -0.3335, color: '#94a3b8' },
    { name: 'Ridge Regression', r2: 0.3512, color: '#3b82f6' },
    { name: 'Random Forest', r2: 0.4613, color: '#8b5cf6' },
    { name: 'XGBoost', r2: 0.4748, color: '#10b981' },
  ];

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
                    <span>Test R² Score</span> <span className="font-bold">0.4748</span>
                  </li>
                  <li className="flex justify-between border-b border-emerald-200/50 pb-1">
                    <span>Test RMSE</span> <span className="font-bold">661.89 kg/ha</span>
                  </li>
                  <li className="flex justify-between pb-1">
                    <span>Cross-Validation</span> <span className="font-medium text-sm">Chronological TimeSeriesSplit</span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg border-b border-border pb-2 mb-2">Feature Importance</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Post-hoc explainability methods (SHAP) reveal that <strong>district geography</strong> (captured via Target Encoding), <strong>historical rainfall</strong>, and <strong>seasonality</strong> strongly influence the model's predictions. The model leverages these features to predict expected yield, but these relationships are purely associational and do not prove explicit causation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelInsightsPage;
