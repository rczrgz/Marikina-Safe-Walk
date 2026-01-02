import React, { useState } from 'react';
import { IncidentType, Coordinates } from '../types';
import { X, AlertTriangle, Lightbulb, UserX, ShieldCheck } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (type: IncidentType, description: string) => void;
  location: Coordinates;
}

export const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, onSubmit, location }) => {
  const [selectedType, setSelectedType] = useState<IncidentType>(IncidentType.POOR_LIGHTING);
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const incidentTypes = [
    { id: IncidentType.POOR_LIGHTING, label: 'Poor Lighting', icon: <Lightbulb className="w-5 h-5 text-amber-400" /> },
    { id: IncidentType.THEFT, label: 'Theft / Pickpocket', icon: <AlertTriangle className="w-5 h-5 text-red-400" /> },
    { id: IncidentType.HARASSMENT, label: 'Harassment', icon: <UserX className="w-5 h-5 text-orange-400" /> },
    { id: IncidentType.SAFE_HAVEN, label: 'Safe Spot', icon: <ShieldCheck className="w-5 h-5 text-emerald-400" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl animate-in zoom-in-95">
        
        <div className="flex justify-between items-center p-5 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white">Report Incident</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-400 block">Incident Type</label>
            <div className="grid grid-cols-2 gap-3">
              {incidentTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                    selectedType === type.id 
                      ? 'bg-slate-800 border-emerald-500 ring-1 ring-emerald-500' 
                      : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="mb-2">{type.icon}</div>
                  <span className="text-xs font-medium text-slate-300">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-400 block">Description</label>
            <textarea
              className="w-full h-24 bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              placeholder="Describe what happened or what makes this area unsafe..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700 flex items-center justify-between">
            <span className="text-xs text-slate-400">Location</span>
            <span className="text-xs font-mono text-emerald-400">
              {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
            </span>
          </div>

          <button
            onClick={() => onSubmit(selectedType, description)}
            disabled={!description.trim()}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-900/20"
          >
            Submit Report
          </button>
        </div>

      </div>
    </div>
  );
};
