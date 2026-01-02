export enum SafetyLevel {
  SAFE = 'SAFE',
  MODERATE = 'MODERATE',
  HIGH_RISK = 'HIGH_RISK',
  EXTREME = 'EXTREME'
}

export enum IncidentType {
  THEFT = 'THEFT',
  POOR_LIGHTING = 'POOR_LIGHTING',
  HARASSMENT = 'HARASSMENT',
  SAFE_HAVEN = 'SAFE_HAVEN' // e.g., police station, open 24/7 store
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Report {
  id: string;
  type: IncidentType;
  description: string;
  location: Coordinates;
  timestamp: string;
  verified: boolean;
}

export interface ZoneData {
  id: string;
  location: Coordinates;
  radius: number; // in meters
  safetyLevel: SafetyLevel;
  reason: string;
}

export interface RouteRequest {
  origin: string;
  destination: string;
}

export interface RouteResult {
  path: Coordinates[]; // simplified path for polyline
  summary: string;
  riskAssessment: string;
  estimatedTime: string;
}
