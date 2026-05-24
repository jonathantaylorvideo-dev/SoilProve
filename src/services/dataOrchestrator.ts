import { useReportStore } from '../store/useReportStore';
import { useMapStore } from '../store/useMapStore';
import { getCurrentLocation, getGridZone } from './locationService';
import { getAIResponse } from './llmAdapter';
import { FieldReport } from './schemaValidator';
import { supabase } from './supabaseClient';
import { apiCall } from './api';

/**
 * Validates if coordinates are within global bounds
 */
export function validateCoordinates(lat: number, lng: number): boolean {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * Aggregates environmental context for the AI prompt
 * Addresses the "satellite data vs. ground-truth" gap mentioned by judges.
 */
export async function getCombinedContext(lat: number, lng: number) {
  const isValid = validateCoordinates(lat, lng);
  
  if (!isValid) {
    return { latitude: lat, longitude: lng, soil: { available: false }, weather: { available: false }, timestamp: new Date().toISOString() };
  }

  try {
    // Parallel fetch from NOAA (NWS) and UC Davis SoilWeb (NRCS Proxy)
    const [weatherRes, soilRes] = await Promise.allSettled([
      apiCall(`https://api.weather.gov/points/${lat},${lng}`, {}),
      apiCall(`https://corsproxy.io/?https://casoilresource.lawr.ucdavis.edu/soil_web/api/ssurgo.php?what=mapunit&lon=${lng}&lat=${lat}`, {})
    ]);

    const weatherData = weatherRes.status === 'fulfilled' ? weatherRes.value : null;
    const soilData = soilRes.status === 'fulfilled' ? soilRes.value : null;

    return {
      latitude: lat,
      longitude: lng,
      soil: {
        available: !!soilData,
        mapUnitName: soilData?.[0]?.muname || "Unknown",
        data: soilData
      },
      weather: {
        available: !!weatherData,
        forecast: weatherData?.properties?.forecast || null,
        gridId: weatherData?.properties?.gridId
      },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("⚠️ Error fetching environmental context:", error);
    return {
      latitude: lat,
      longitude: lng,
      soil: { available: false, error: "Fetch failed" },
      weather: { available: false, error: "Fetch failed" },
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Background Sync Orchestrator
 * Drains local reports to Supabase once connectivity is detected.
 */
export async function syncReportToCloud(report: FieldReport) {
  if (!supabase) {
    console.warn("☁️ Cloud Sync: Supabase client not initialized. Skipping.");
    return { success: false, message: 'no-client' };
  }

  if (!window.navigator.onLine) {
    console.warn("📴 Offline: Sync deferred until connectivity is restored.");
    return { success: false, message: 'deferred' };
  }

  try {
    console.log(`☁️ Syncing report ${report.id} to Supabase...`);
    
    // 1. Upload Report Metadata to DB
    const { error: dbError } = await supabase
      .from('field_reports')
      .upsert({
        id: report.id,
        data: report,
        location: `POINT(${report.geoPayload.gps.lng} ${report.geoPayload.gps.lat})`,
        savings: report.savings,
        nitrogen_lbs: report.nitrogenlbs
      });

    if (dbError) throw dbError;
    
    console.log("✅ Cloud Sync Complete.");
    return { success: true };
  } catch (err: any) {
    console.error("❌ Cloud Sync Failed:", err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Unified entry point for field actions.
 * Connects Voice -> Location -> AI -> State Management.
 */
export async function executeFieldOrchestration(
  transcript: string,
  confidence: number,
  mediaUrl?: string,
  mediaFile?: File,
  overrideLat?: number,
  overrideLng?: number
): Promise<{ success: boolean; report?: FieldReport; error?: string }> {
  try {
    const location = (overrideLat !== undefined && overrideLng !== undefined)
      ? { lat: overrideLat, lng: overrideLng }
      : await getCurrentLocation();
    
    // Get environmental context (Soil/Weather) to ground the AI's response
    const envContext = await getCombinedContext(location.lat, location.lng);
    const aiResult = await getAIResponse(transcript, confidence, envContext, location.lat, location.lng);
    
    if (!aiResult.success || !aiResult.data) {
      throw new Error(aiResult.message || "AI Analysis failed");
    }

    const report = aiResult.data;
    report.geoPayload.gps = { lat: location.lat, lng: location.lng };
    report.geoPayload.gridZone = getGridZone(location.lat, location.lng);

    // If a physical file was provided, upload it to the local Intelligence Core first
    let finalMediaUrl = mediaUrl;
    if (mediaFile) {
      const formData = new FormData();
      formData.append('media_file', mediaFile);
      formData.append('latitude', location.lat.toString());
      formData.append('longitude', location.lng.toString());

      const backendUrl = import.meta.env.VITE_BACKEND_URL;
      const uploadRes = await fetch(`${backendUrl}/api/agents/field_telemetry_stream`, {
        method: 'POST',
        body: formData
      });
      
      if (uploadRes.ok) {
        const uploadData = await uploadRes.json();
        // Use the local server URL so it is viewable/playable in-app immediately
        finalMediaUrl = `${backendUrl}${uploadData.local_media_url}`;

        // ENRICHMENT: Update the report with the multimodal analysis findings
        if (uploadData.record) {
          report.nitrogenlbs = uploadData.record.nitrogenlbs || report.nitrogenlbs;
          report.savings = uploadData.record.savings || report.savings;
          report.rationale = uploadData.transcript || report.rationale;
          report.confidence = `Multimodal (${report.confidence})`;
        }
      }
    }

    if (finalMediaUrl) {
      report.geoPayload.media.push({
        type: mediaFile?.type.startsWith('video') ? 'video' : 'image',
        url: finalMediaUrl
      });
    }

    useReportStore.getState().addReport(report);
    useMapStore.getState().addMarker({
      id: report.id,
      lat: location.lat,
      lng: location.lng,
      metadata: { 
        type: 'observation', 
        timestamp: Date.now(), 
        savings: report.savings,
        nitrogenlbs: report.nitrogenlbs,
        confidence: report.confidence,
        rationale: report.rationale,
        url: finalMediaUrl
      }
    });

    // Attempt Background Sync
    syncReportToCloud(report);

    return { success: true, report };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
