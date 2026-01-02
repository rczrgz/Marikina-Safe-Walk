import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Coordinates, Report, ZoneData, RouteResult } from '../types';
import { AlertTriangle, Lightbulb, MapPin, Shield } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';

interface MapDisplayProps {
  center: Coordinates;
  reports: Report[];
  zones: ZoneData[];
  route: RouteResult | null;
  onMapClick: (coords: Coordinates) => void;
  selectedLocation: Coordinates | null;
}

// Define enums as constants to avoid TypeScript value/type issues
const IncidentType = {
  THEFT: 'THEFT',
  POOR_LIGHTING: 'POOR_LIGHTING',
  HARASSMENT: 'HARASSMENT',
  SAFE_HAVEN: 'SAFE_HAVEN'
} as const;

const SafetyLevel = {
  SAFE: 'SAFE',
  MODERATE: 'MODERATE',
  HIGH_RISK: 'HIGH_RISK',
  EXTREME: 'EXTREME'
} as const;

// Helper to Create Custom Icons using Lucide React
const createIcon = (icon: React.ReactNode, color: string) => {
  const html = renderToStaticMarkup(
    <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-lg ${color}`}>
      {icon}
    </div>
  );
  return L.divIcon({
    html: html,
    className: 'custom-leaflet-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

const icons: Record<string, L.DivIcon> = {
  [IncidentType.THEFT]: createIcon(<AlertTriangle size={16} className="text-white" />, 'bg-red-500'),
  [IncidentType.POOR_LIGHTING]: createIcon(<Lightbulb size={16} className="text-white" />, 'bg-amber-500'),
  [IncidentType.HARASSMENT]: createIcon(<AlertTriangle size={16} className="text-white" />, 'bg-orange-600'),
  [IncidentType.SAFE_HAVEN]: createIcon(<Shield size={16} className="text-white" />, 'bg-emerald-500'),
  selection: createIcon(<MapPin size={16} className="text-white" />, 'bg-blue-600')
};

const safetyColors: Record<string, string> = {
  [SafetyLevel.SAFE]: '#10b981',      // emerald-500
  [SafetyLevel.MODERATE]: '#f59e0b',  // amber-500
  [SafetyLevel.HIGH_RISK]: '#ef4444', // red-500
  [SafetyLevel.EXTREME]: '#7f1d1d'    // red-900
};

// Component to handle map clicks and view updates
const MapController = ({ 
  center, 
  onMapClick 
}: { 
  center: Coordinates, 
  onMapClick: (c: Coordinates) => void 
}) => {
  const map = useMap();

  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    }
  });

  useEffect(() => {
    map.flyTo([center.lat, center.lng], 14, { animate: true });
  }, [center, map]);

  return null;
};

export const MapDisplay: React.FC<MapDisplayProps> = ({ 
  center, 
  reports, 
  zones, 
  route, 
  onMapClick, 
  selectedLocation 
}) => {
  
  return (
    <div className="h-full w-full bg-slate-900 relative">
      <MapContainer 
        center={[center.lat, center.lng]} 
        zoom={13} 
        scrollWheelZoom={true} 
        className="h-full w-full z-0"
        attributionControl={false}
      >
        {/* Dark Mode Map Tiles - CartoDB Dark Matter */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        <MapController center={center} onMapClick={onMapClick} />

        {/* Render Heatmap Zones */}
        {zones.map((zone) => (
          <Circle
            key={zone.id}
            center={[zone.location.lat, zone.location.lng]}
            radius={zone.radius}
            pathOptions={{ 
              color: safetyColors[zone.safetyLevel] || '#6b7280', 
              fillColor: safetyColors[zone.safetyLevel] || '#6b7280', 
              fillOpacity: 0.2,
              weight: 1
            }}
          >
            <Popup className="bg-slate-800 text-slate-200">
              <div className="p-1">
                <strong className="block text-sm mb-1">
                  {zone.safetyLevel.replace(/_/g, ' ')} ZONE
                </strong>
                <p className="text-xs text-slate-400">{zone.reason}</p>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Render Reports */}
        {reports.map((report) => (
          <Marker 
            key={report.id} 
            position={[report.location.lat, report.location.lng]}
            icon={icons[report.type] || icons[IncidentType.THEFT]}
          >
            <Popup>
               <div className="min-w-[150px]">
                <strong className="block text-slate-800 text-sm">
                  {report.type.replace(/_/g, ' ')}
                </strong>
                <p className="text-slate-600 text-xs my-1">{report.description}</p>
                <span className="text-[10px] text-slate-400">
                  {new Date(report.timestamp).toLocaleDateString()}
                </span>
               </div>
            </Popup>
          </Marker>
        ))}

        {/* Render Route Polyline */}
        {route && (
          <Polyline 
            positions={route.path.map(p => [p.lat, p.lng])}
            pathOptions={{ 
              color: '#34d399', 
              weight: 4, 
              opacity: 0.8, 
              dashArray: '10, 10' 
            }} 
          />
        )}

        {/* Render Selected Point for New Report */}
        {selectedLocation && (
          <Marker 
            position={[selectedLocation.lat, selectedLocation.lng]} 
            icon={icons.selection} 
          />
        )}

      </MapContainer>
    </div>
  );
};