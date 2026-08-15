import React from 'react';

const MapPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Sri Lanka Map Explorer</h1>
      <p className="text-muted-foreground">Interactive spatial analysis of district-level paddy yield and climate data.</p>
      
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm flex items-center justify-center min-h-[500px]">
        <div className="text-center text-muted-foreground">
          <p className="mb-2">Map foundation initialized.</p>
          <p className="text-sm">Leaflet and React-Leaflet integration will be fully implemented in a subsequent phase.</p>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
