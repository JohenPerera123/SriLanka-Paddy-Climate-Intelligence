import React from 'react';

const HistoryPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Historical Analysis</h1>
      <p className="text-muted-foreground">Deep dive into historical paddy yield by district and season.</p>
      
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm flex items-center justify-center min-h-[500px]">
        <div className="text-center text-muted-foreground">
          <p className="mb-2">Historical data explorer foundation initialized.</p>
          <p className="text-sm">Interactive filtering and tabular data views will be implemented here.</p>
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
