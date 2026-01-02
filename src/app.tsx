import { useState, useEffect, useCallback } from 'react';
import { MapDisplay } from './components/MapDisplay';
import { Sidebar } from './components/Sidebar';
import { ReportModal } from './components/ReportModal';
import { Coordinates, Report, ZoneData, RouteResult, SafetyLevel, IncidentType } from './types';
import { fetchSafetyData, generateSafeRoute } from './services/geminiService';
import { Loader2, ShieldCheck } from 'lucide-react';


const MARIKINA_CENTER: Coordinates = { lat: 14.6336, lng: 121.0984 };

export default function App() {
  const [currentLocation, setCurrentLocation] = useState<Coordinates>(MARIKINA_CENTER);
  const [reports, setReports] = useState<Report[]>([]);
  const [zones, setZones] = useState<ZoneData[]>([]);
  const [activeRoute, setActiveRoute] = useState<RouteResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [selectedLocationForReport, setSelectedLocationForReport] = useState<Coordinates | null>(null);

  const refreshSafetyData = useCallback(async (center: Coordinates) => {
    setLoading(true);
    setLoadingText('Analyzing crime stats & lighting...');
    try {
      const data = await fetchSafetyData(center);
      if (data) {
        setZones(data.zones);
        // We use a functional update to avoid issues with stale reports state if multiple calls happen
        setReports(prev => {
          // Filter out duplicates if any
          const existingIds = new Set(prev.map(r => r.id));
          const newReports = data.recentReports.filter(r => !existingIds.has(r.id));
          return [...prev, ...newReports];
        });
      }
    } catch (e) {
      console.error("Failed to load safety data", e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Data Load
  useEffect(() => {
    let locationRequested = false;

    const handleSuccess = (position: GeolocationPosition) => {
      const coords = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };
      setCurrentLocation(coords);
      refreshSafetyData(coords);
    };

    const handleError = (error: GeolocationPositionError) => {
      // Improved error logging to avoid [object Object]
      let message = "Unknown error";
      switch(error.code) {
        case error.PERMISSION_DENIED: message = "Permission denied"; break;
        case error.POSITION_UNAVAILABLE: message = "Position unavailable"; break;
        case error.TIMEOUT: message = "Request timed out"; break;
      }
      console.warn(`Geolocation failed: ${message} (${error.message})`);
      
      // Fallback to Marikina Center on error
      refreshSafetyData(MARIKINA_CENTER);
    };

    if (navigator.geolocation) {
      locationRequested = true;
      navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
        timeout: 8000,
        enableHighAccuracy: false // More reliable in restricted environments
      });
    }

    // If geolocation is not supported or if the request didn't even start
    if (!locationRequested) {
      refreshSafetyData(MARIKINA_CENTER);
    }
  }, [refreshSafetyData]);

  const handleRouteRequest = async (origin: string, dest: string) => {
    setLoading(true);
    setLoadingText(`Calculating safest path to ${dest}...`);
    setActiveRoute(null);
    try {
      const route = await generateSafeRoute(origin, dest, currentLocation);
      if (route) {
        setActiveRoute(route);
      } else {
        alert("Could not calculate a safe route for this path.");
      }
    } catch (e) {
      console.error("Routing failed", e);
      alert("An error occurred while calculating the route.");
    } finally {
      setLoading(false);
    }
  };

  const handleMapClick = (coords: Coordinates) => {
    setSelectedLocationForReport(coords);
  };

  const handleSubmitReport = (type: IncidentType, desc: string) => {
    if (!selectedLocationForReport) return;
    
    const newReport: Report = {
      id: `report-${Date.now()}`,
      type,
      description: desc,
      location: selectedLocationForReport,
      timestamp: new Date().toISOString(),
      verified: false
    };

    setReports(prev => [newReport, ...prev]);
    setIsModalOpen(false);
    setSelectedLocationForReport(null);
  };

  return (
    <div className="flex h-screen w-full flex-col md:flex-row bg-slate-950 text-white overflow-hidden relative">
      
      {/* Mobile Header */}
      <div className="md:hidden p-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center z-20">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-emerald-400" />
          <h1 className="font-bold text-lg">SafeWalk Marikina</h1>
        </div>
      </div>

      {/* Sidebar / Controls */}
      <div className="w-full md:w-96 z-10 flex-shrink-0 bg-slate-900 border-r border-slate-800 h-1/3 md:h-full overflow-y-auto">
        <Sidebar 
          reports={reports}
          onRouteRequest={handleRouteRequest}
          onOpenReport={() => {
            if (!selectedLocationForReport) {
              setSelectedLocationForReport(currentLocation);
            }
            setIsModalOpen(true);
          }}
          loading={loading}
          activeRoute={activeRoute}
        />
      </div>

      {/* Map Area */}
      <div className="flex-grow relative h-2/3 md:h-full z-0">
        <MapDisplay 
          center={currentLocation}
          reports={reports}
          zones={zones}
          route={activeRoute}
          onMapClick={handleMapClick}
          selectedLocation={selectedLocationForReport}
        />

        {/* Loading Overlay */}
        {loading && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur border border-slate-700 px-6 py-3 rounded-full flex items-center gap-3 shadow-xl z-[500]">
            <Loader2 className="animate-spin text-emerald-500 h-5 w-5" />
            <span className="text-sm font-medium text-emerald-100">{loadingText}</span>
          </div>
        )}
      </div>

      {/* Report Modal */}
      {isModalOpen && (
        <ReportModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmitReport}
          location={selectedLocationForReport || currentLocation}
        />
      )}
    </div>
  );
}
