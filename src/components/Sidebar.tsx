import React, { useState } from 'react';
import { Report, RouteResult } from '../types';
import { Navigation, AlertCircle, Clock, MapPin, ShieldCheck } from 'lucide-react';

interface SidebarProps {
  reports: Report[];
  onRouteRequest: (origin: string, destination: string) => void;
  onOpenReport: () => void;
  loading: boolean;
  activeRoute: RouteResult | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  reports,
  onRouteRequest,
  onOpenReport,
  loading,
  activeRoute
}) => {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (origin.trim() && destination.trim()) {
      onRouteRequest(origin.trim(), destination.trim());
    }
  };

  return (
    <div className="h-full flex flex-col p-4 space-y-4">
      {/* Header - Desktop only */}
      <div className="hidden md:flex items-center gap-2 pb-4 border-b border-slate-800">
        <ShieldCheck className="text-emerald-400" size={28} />
        <div>
          <h1 className="font-bold text-xl">SafeWalk Marikina</h1>
          <p className="text-xs text-slate-400">Navigate with confidence</p>
        </div>
      </div>

      {/* Route Planning */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
          Plan Your Route
        </h2>
        <form onSubmit={handleSubmit} className="space-y-2">
          <input
            type="text"
            placeholder="Current location (e.g. Concepcion Uno)"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-slate-500"
          />
          <input
            type="text"
            placeholder="Destination (e.g. Riverbanks Center)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-slate-500"
          />
          <button
            type="submit"
            disabled={loading || !origin.trim() || !destination.trim()}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Navigation size={16} />
            Find Safe Route
          </button>
        </form>
      </div>

      {/* Active Route Info */}
      {activeRoute && (
        <div className="bg-emerald-900/30 border border-emerald-700/50 rounded-lg p-3 space-y-2">
          <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
            <MapPin size={16} />
            Active Route
          </h3>
          <p className="text-xs text-slate-300">{activeRoute.summary}</p>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={14} />
            <span>{activeRoute.estimatedTime}</span>
          </div>
          {activeRoute.riskAssessment && (
            <p className="text-xs text-amber-400 flex items-start gap-2">
              <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
              <span>{activeRoute.riskAssessment}</span>
            </p>
          )}
        </div>
      )}

      {/* Report Button */}
      <button
        onClick={onOpenReport}
        className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
      >
        <AlertCircle size={16} />
        Report Incident
      </button>

      {/* Recent Reports */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wide mb-3">
          Recent Reports
        </h2>
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {reports.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">
              No recent incidents reported nearby.
            </p>
          ) : (
            reports.slice(0, 20).map((report) => (
              <div
                key={report.id}
                className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-3 space-y-1 hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-400 uppercase">
                    {report.type.replace(/_/g, ' ')}
                  </span>
                  {report.verified && (
                    <span className="text-[10px] bg-emerald-900/50 text-emerald-400 px-2 py-0.5 rounded">
                      Verified
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 line-clamp-2">
                  {report.description}
                </p>
                <p className="text-[10px] text-slate-500">
                  {new Date(report.timestamp).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Emergency Notice */}
      <div className="pt-3 border-t border-slate-800">
        <p className="text-[10px] text-slate-500 flex items-center gap-1">
          <AlertCircle size={12} />
          Call 911 for immediate emergencies
        </p>
      </div>
    </div>
  );
};