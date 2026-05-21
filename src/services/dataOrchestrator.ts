import type { MediaItem } from './schemaValidator';
import { useReportStore } from '../store/useReportStore';

export async function ingestFieldMedia(type: 'image' | 'video' | 'audio', blob: Blob, reportId: string) {
  const url = URL.createObjectURL(blob);
  
  let report = useReportStore.getState().fieldReports.find(r => r.id === reportId);
  
  if (!report) {
    report = {
      id: reportId,
      nitrogenlbs: Math.floor(Math.random() * 50) + 50,
      savings: Math.floor(Math.random() * 200) + 100,
      confidence: "High",
      rationale: "Field capture in progress...",
      geoPayload: { gps: { lat: 38.737, lng: -90.413 }, media: [] }
    };
  }

  const mediaItem: MediaItem = { type, url, playbackUrl: type !== 'image' ? url : undefined };
  const updatedReport = {
    ...report,
    geoPayload: { ...report.geoPayload, media: [...report.geoPayload.media, mediaItem] },
  };

  useReportStore.getState().addReport(updatedReport);
  return { success: true, report: updatedReport };
}