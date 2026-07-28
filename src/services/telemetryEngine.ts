import { TelemetryMatrixPoint, TelemetryStreamPayload } from '../types/telemetry';

export class TelemetryEngine {
  private activeStreams: Map<string, boolean> = new Map();

  public processPayload(payload: TelemetryStreamPayload): readonly TelemetryMatrixPoint[] {
    if (!payload.points || payload.points.length === 0) {
      return [];
    }

    return payload.points.map((point): TelemetryMatrixPoint => ({
      id: point.id,
      timestamp: point.timestamp,
      latitude: point.latitude,
      longitude: point.longitude,
      moistureLevel: Math.max(0, Math.min(100, point.moistureLevel)),
      temperature: point.temperature,
      conductivity: point.conductivity,
      metadata: Object.freeze({ ...point.metadata }),
    }));
  }

  public registerStream(streamId: string): void {
    this.activeStreams.set(streamId, true);
  }

  public unregisterStream(streamId: string): void {
    this.activeStreams.delete(streamId);
  }
}