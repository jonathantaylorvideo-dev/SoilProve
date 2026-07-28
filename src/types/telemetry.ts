export interface TelemetryMatrixPoint {
  readonly id: string;
  readonly timestamp: number;
  readonly latitude: number;
  readonly longitude: number;
  readonly moistureLevel: number;
  readonly temperature: number;
  readonly conductivity: number;
  readonly metadata: Readonly<Record<string, string | number | boolean>>;
}

export interface TelemetryStreamPayload {
  readonly streamId: string;
  readonly batchSeq: number;
  readonly points: readonly TelemetryMatrixPoint[];
  readonly checksum: string;
}