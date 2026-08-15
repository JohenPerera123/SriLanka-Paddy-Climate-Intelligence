import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useHistory } from '../hooks/useQueries';
import { Filter, AlertTriangle } from 'lucide-react';
import L from 'leaflet';

// Fix Leaflet's default icon path issues in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// A simplified set of coordinates for Sri Lankan districts for demonstration.
// In a full implementation, a robust GeoJSON layer should be used.
const DISTRICT_COORDS: Record<string, [number, number]> = {
  "Ampara": [7.2968, 81.6724],
  "Anuradhapura": [8.3114, 80.4168],
  "Colombo": [6.9271, 79.8612],
  "Galle": [6.0328, 80.2150],
  "Jaffna": [9.6615, 80.0255],
  "Kandy": [7.2906, 80.6337],
  "Kurunegala": [7.4818, 80.3609],
  "Trincomalee": [8.5811, 81.2335],
  // Other districts fallback to center or are omitted if not in this mock dict
};

const MapPage: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [selectedSeason, setSelectedSeason] = useState<string>('Maha');
  
  const { data: historyData, isLoading, isError } = useHistory({
    start_year: selectedYear,
    end_year: selectedYear,
    season: selectedSeason
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sri Lanka Map Explorer</h1>
          <p className="text-muted-foreground">Spatial distribution of historical paddy yield and rainfall.</p>
        </div>
        
        <div className="bg-card border border-border p-2 rounded-lg flex gap-2 items-center shadow-sm">
          <Filter size={18} className="text-muted-foreground ml-2" />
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
          
          {!isLoading && historyData?.records.map((record, idx) => {
            const coords = DISTRICT_COORDS[record.district];
            if (!coords) return null; // Skip if no coords in mock dict
            
            return (
              <Marker key={idx} position={coords}>
                <Popup>
                  <div className="text-sm">
                    <h3 className="font-bold text-lg mb-1">{record.district}</h3>
                    <p className="text-muted-foreground mb-2">{record.season} {record.year}</p>
                    <div className="space-y-1">
                      <div className="flex justify-between gap-4">
                        <span className="font-medium">Yield:</span>
                        <span>{record.yield_kg_per_ha ? `${Math.round(record.yield_kg_per_ha).toLocaleString()} kg/ha` : 'N/A'}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="font-medium">Rainfall:</span>
                        <span>{record.rainfall_mm ? `${Math.round(record.rainfall_mm).toLocaleString()} mm` : 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            )
          })}
        </MapContainer>
        
        {isLoading && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-[1000]">
            <div className="bg-card p-4 rounded-lg shadow-lg flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="font-medium">Loading spatial data...</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm">
        <p><strong>Note:</strong> District markers are currently displayed using static point coordinates for demonstration. A complete GeoJSON integration is required for district polygon boundaries.</p>
      </div>
    </div>
  );
};

export default MapPage;
