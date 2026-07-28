import { syncOrchestrator } from './persistence';

/**
 * upsertField: Persists the digital boundary to the cloud.
 * Converts coordinate arrays to PostGIS GeoJSON for spatial analysis.
 */
export async function upsertField(fieldData: { 
  name: string; 
  points: [number, number][]; 
  metadata: any 
}) {
  // PostGIS requires Polygons to be closed (first and last point must be equal)
  const ring = fieldData.points.map(p => [p[1], p[0]]); // GeoJSON is [lng, lat]
  if (ring.length > 0) {
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      ring.push([first[0], first[1]]);
    }
  }

  // Transform ring into WKT (Well-Known Text) for reliable PostGIS parsing
  const wktPoints = ring.map(p => `${p[0]} ${p[1]}`).join(', ');
  const wkt = `POLYGON((${wktPoints}))`;

  const result = await syncOrchestrator('fields', {
    name: fieldData.name,
    boundary: wkt,
    metadata: fieldData.metadata,
    updated_at: new Date().toISOString()
  });

  return { success: result.success, error: result.error };
}