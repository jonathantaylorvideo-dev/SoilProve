import { useReportStore } from '../store/useReportStore';
import { useMapStore } from '../store/useMapStore';

export async function ingestFieldMedia(
  type: 'image' | 'video' | 'audio', 
  reportId: string,
  aiMetadata: any // This now receives the parsed JSON object
) {
  const coords = { lat: 38.737, lng: -90.413 };
  
  const report = {
    id: reportId,
    nitrogenlbs: aiMetadata.financials?.nitrogenlbs || 20,
    savings: aiMetadata.financials?.savings || 50,
    confidence: "High",
    peerData: "Regional average data",
    historicalData: "Historical trend data",
    rationale: "AI-analyzed field capture.",
    geoPayload: { 
      gps: coords, 
      timestamp: new Date().toISOString(),
      media: [],
      gridZone: "15T"
    }
  };

  useReportStore.getState().addReport(report);
  
  useMapStore.getState().addMarker({
    id: reportId,
    lat: coords.lat,
    lng: coords.lng,
    metadata: { type, timestamp: Date.now(), ...aiMetadata }
  });

  return { success: true, report };
}
