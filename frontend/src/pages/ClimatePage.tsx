import React from 'react';

const ClimatePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Climate Intelligence</h1>
      <p className="text-muted-foreground">Historical analysis of ONI, DMI, and localized rainfall patterns.</p>
      
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm flex items-center justify-center min-h-[500px]">
        <div className="text-center text-muted-foreground">
          <p className="mb-2">Climate dashboard foundation initialized.</p>
          <p className="text-sm">Time series charts for climate indices will be integrated here.</p>
        </div>
      </div>
    </div>
  );
};

export default ClimatePage;
