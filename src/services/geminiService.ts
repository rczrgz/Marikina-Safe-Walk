import { GoogleGenerativeAI } from "@google/generative-ai";
import { Coordinates, ZoneData, Report, RouteResult, SafetyLevel, IncidentType } from '../types';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');

// System instructions for the persona
const SYSTEM_INSTRUCTION = `
You are a highly advanced urban safety AI for Marikina, Philippines. 
You specialize in crime prevention through environmental design (CPTED).
You have access to historical crime patterns, streetlight density data, and traffic flow.
When asked for data, generate realistic, plausible synthetic data based on the specific neighborhood in Marikina requested.
Use real barangay names and street names where possible (e.g., Concepcion Uno, Malanday, Tumana, Marikina Heights).
`;

/**
 * Generates mock safety hotspots and recent reports based on a location.
 */
export const fetchSafetyData = async (center: Coordinates): Promise<{ zones: ZoneData[], recentReports: Report[] } | null> => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_INSTRUCTION
    });

    const prompt = `
    Analyze the area around Latitude: ${center.lat}, Longitude: ${center.lng} in Marikina.
    Generate a JSON response containing:
    1. A list of 4-6 'zones' (heatmap circles) indicating safety levels.
       Each zone must have: id (string), lat (number), lng (number), radius (number in meters), safetyLevel (SAFE/MODERATE/HIGH_RISK/EXTREME), reason (string)
       - High risk areas: Tumana (flood prone/unlit), secluded riverbanks, dark alleys in Malanday.
       - Safe areas: Marikina Heights, Riverbanks Center, Lilac Street, City Hall area.
    2. A list of 3-5 'recentReports' from users.
       Each report must have: id (string), type (THEFT/POOR_LIGHTING/HARASSMENT/SAFE_HAVEN), description (string), lat (number), lng (number), timestamp (ISO date string), verified (boolean)

    Return ONLY valid JSON with structure: {"zones": [...], "recentReports": [...]}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean markdown formatting if present
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const data = JSON.parse(cleanText);

    // Map raw JSON to our TypeScript interfaces
    const mappedZones: ZoneData[] = data.zones.map((z: any) => ({
      id: z.id,
      location: { lat: z.lat, lng: z.lng },
      radius: z.radius,
      safetyLevel: z.safetyLevel as SafetyLevel,
      reason: z.reason
    }));

    const mappedReports: Report[] = data.recentReports.map((r: any) => ({
      id: r.id,
      type: r.type as IncidentType,
      description: r.description,
      location: { lat: r.lat, lng: r.lng },
      timestamp: r.timestamp,
      verified: r.verified
    }));

    return { zones: mappedZones, recentReports: mappedReports };

  } catch (error) {
    console.error("Gemini Safety Analysis Error:", error);
    return null;
  }
};

/**
 * Generates a "Safe Path" consisting of coordinates.
 */
export const generateSafeRoute = async (origin: string, destination: string, centerContext: Coordinates): Promise<RouteResult | null> => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_INSTRUCTION
    });

    const prompt = `
    I need a walking route from "${origin}" to "${destination}" in/near Marikina.
    Assume the user is near Lat: ${centerContext.lat}, Lng: ${centerContext.lng}.
    
    Generate a safe route that avoids unlit streets and known crime hotspots.
    Return a JSON object with:
    - path: Array of at least 10 coordinates [{lat: number, lng: number}, ...]
    - summary: String describing the route
    - riskAssessment: String assessing safety
    - estimatedTime: String (e.g., "15 minutes")

    Return ONLY valid JSON.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const data = JSON.parse(cleanText);
    
    return {
      path: data.path,
      summary: data.summary,
      riskAssessment: data.riskAssessment,
      estimatedTime: data.estimatedTime
    };

  } catch (error) {
    console.error("Gemini Routing Error:", error);
    return null;
  }
};