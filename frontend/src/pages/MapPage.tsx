import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useHistory } from '../hooks/useQueries';
import { Filter, AlertTriangle } from 'lucide-react';
import L from 'leaflet';
// @ts-ignore
import sriLankaGeoJSON from '../assets/data/sri-lanka-districts.json';

// Fix Leaflet's default icon path issues in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapPage: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [selectedSeason, setSelectedSeason] = useState<string>('Maha');
  const [selectedMetric, setSelectedMetric] = useState<'yield' | 'rainfall'>('yield');
  
  const { data: historyData, isLoading, isError } = useHistory({
    start_year: selectedYear,
    end_year: selectedYear,
    season: selectedSeason
  });

  const { dataDict, minVal, maxVal } = useMemo(() => {
    if (!historyData || !historyData.records) return { dataDict: {}, minVal: 0, maxVal: 0 };
    
    const dict: Record<string, number> = {};
    let min = Infinity;
    let max = -Infinity;
    
    historyData.records.forEach(r => {
      const val = selectedMetric === 'yield' ? r.yield_kg_per_ha : r.rainfall_mm;
      if (val != null) {
        // Map dataset names to GeoJSON canonical names
        const normalizedDatasetName = r.district.toLowerCase().trim();
        let canonicalName = normalizedDatasetName;
        if (canonicalName === 'moneragala') canonicalName = 'monaragala';
        if (canonicalName === 'mullattivu') canonicalName = 'mullaitivu';
        
        dict[canonicalName] = val;
        if (val < min) min = val;
        if (val > max) max = val;
      }
    });
    
    return { dataDict: dict, minVal: min === Infinity ? 0 : min, maxVal: max === -Infinity ? 0 : max };
  }, [historyData, selectedMetric]);

  const getColor = (val: number | undefined) => {
    if (val === undefined || maxVal === minVal) return '#f1f5f9'; // neutral slate-100
    
    // Normalize value between 0 and 1
    const normalized = (val - minVal) / (maxVal - minVal);
    
    if (selectedMetric === 'yield') {
      // Light green to dark green: hsl(142, 70%, lightness)
      const lightness = 85 - (normalized * 55); // 85% to 30%
      return `hsl(142, 70%, ${lightness}%)`;
    } else {
      // Light blue to dark blue: hsl(220, 80%, lightness)
      const lightness = 85 - (normalized * 55); // 85% to 30%
      return `hsl(220, 80%, ${lightness}%)`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sri Lanka Map Explorer</h1>
          <p className="text-muted-foreground">Spatial distribution of historical paddy yield and rainfall.</p>
        </div>
        
        <div className="bg-card border border-border p-2 rounded-lg flex gap-2 items-center shadow-sm flex-wrap">
          <Filter size={18} className="text-muted-foreground ml-2" />
          <select 
            value={selectedMetric} 
            onChange={e => setSelectedMetric(e.target.value as 'yield' | 'rainfall')}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm shadow-sm focus:outline-none"
          >
            <option value="yield">Yield (kg/ha)</option>
            <option value="rainfall">Rainfall (mm)</option>
          </select>
          <select 
            value={selectedSeason} 
            onChange={e => setSelectedSeason(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm shadow-sm focus:outline-none"
          >
            <option value="Maha">Maha</option>
            <option value="Yala">Yala</option>
          </select>
          <select 
            value={selectedYear} 
            onChange={e => setSelectedYear(Number(e.target.value))}
            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm shadow-sm focus:outline-none"
          >
            {[...Array(44)].map((_, i) => (
              <option key={1981+i} value={1981+i}>{1981+i}</option>
            )).reverse()}
          </select>
        </div>
      </div>
      
      {isError && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg flex gap-3 items-center">
          <AlertTriangle size={20} />
          Failed to load geographical historical data.
        </div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm h-[600px] relative z-0">
        <MapContainer center={[7.8731, 80.7718] as any} zoom={7} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          
          <GeoJSON 
            key={`${selectedYear}-${selectedSeason}-${selectedMetric}-${isLoading}`}
            data={sriLankaGeoJSON as any} 
            style={(feature) => {
              let fill = '#f1f5f9';
              if (feature?.properties?.shapeName) {
                const geojsonName = feature.properties.shapeName.replace(' District', '').toLowerCase().trim();
                fill = getColor(dataDict[geojsonName]);
              }
              return {
                color: '#475569',
                weight: 1,
                fillColor: fill,
                fillOpacity: 0.8
              };
            }}
            onEachFeature={(feature, layer) => {
              if (feature.properties && feature.properties.shapeName) {
                const rawName = feature.properties.shapeName.replace(' District', '');
                const geojsonName = rawName.toLowerCase().trim();
                const val = dataDict[geojsonName];
                
                let tooltipContent = `<div class="font-bold text-sm">${rawName}</div>`;
                if (val !== undefined) {
                  const formattedVal = Math.round(val).toLocaleString();
                  const unit = selectedMetric === 'yield' ? 'kg/ha' : 'mm';
                  tooltipContent += `<div class="text-xs text-muted-foreground mt-1">${selectedMetric === 'yield' ? 'Yield' : 'Rainfall'}: <strong>${formattedVal}</strong> ${unit}</div>`;
                } else {
                  tooltipContent += `<div class="text-xs text-muted-foreground italic mt-1">No data available</div>`;
                }
                
                layer.bindTooltip(tooltipContent, { sticky: true });
              }
            }}
          />
        </MapContainer>
        
        {/* Map Legend */}
        {!isLoading && !isError && maxVal > 0 && (
          <div className="absolute bottom-6 right-6 bg-card/90 backdrop-blur-sm p-3 rounded-lg shadow-md border border-border z-[1000] text-xs">
            <div className="font-semibold mb-2 text-foreground">
              {selectedMetric === 'yield' ? 'Paddy Yield (kg/ha)' : 'Rainfall (mm)'}
            </div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-4 h-4 rounded border border-slate-300" style={{ backgroundColor: getColor(maxVal) }}></div>
              <span className="text-muted-foreground">High ({Math.round(maxVal).toLocaleString()})</span>
            </div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-4 h-4 rounded border border-slate-300" style={{ backgroundColor: getColor(minVal + (maxVal-minVal)/2) }}></div>
              <span className="text-muted-foreground">Medium</span>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-4 h-4 rounded border border-slate-300" style={{ backgroundColor: getColor(minVal) }}></div>
              <span className="text-muted-foreground">Low ({Math.round(minVal).toLocaleString()})</span>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-border">
              <div className="w-4 h-4 rounded bg-[#f1f5f9] border border-slate-300"></div>
              <span className="italic text-muted-foreground">No Data</span>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-[1000]">
            <div className="bg-card p-4 rounded-lg shadow-lg flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="font-medium">Loading spatial data...</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-emerald-50 text-emerald-800 p-4 rounded-lg text-sm">
        <p><strong>Note:</strong> Map visualizations now reflect dynamic historical data via choropleth styling.</p>
      </div>
    </div>
  );
};

export default MapPage;
