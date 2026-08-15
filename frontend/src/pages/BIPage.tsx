import React from 'react';

const BIPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Business Intelligence</h1>
      <p className="text-muted-foreground">Interactive dashboards visualizing Phase 3 EDA findings.</p>
      
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm flex items-center justify-center min-h-[500px]">
        <div className="text-center text-muted-foreground">
          <p className="mb-2">BI Dashboards foundation initialized.</p>
          <p className="text-sm">Recharts integration and historical correlations will be populated here.</p>
        </div>
      </div>
    </div>
  );
};

export default BIPage;
