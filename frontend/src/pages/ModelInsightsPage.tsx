import React from 'react';

const ModelInsightsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Model Insights</h1>
      <p className="text-muted-foreground">Explainability and performance metrics for the XGBoost yield prediction model.</p>
      
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm flex items-center justify-center min-h-[500px]">
        <div className="text-center text-muted-foreground">
          <p className="mb-2">Model insights foundation initialized.</p>
          <p className="text-sm">SHAP visualizations and performance metrics from Phase 4 will be integrated here.</p>
        </div>
      </div>
    </div>
  );
};

export default ModelInsightsPage;
