/**
 * Robust Location Resolver for Soil_Prove
 * Handles GPS/Wi-Fi/Cellular hierarchy with fallback for demo reliability
 */

export interface LocationResult {
  lat: number;
  lng: number;
  accuracy?: number;
  source: 'GPS' | 'FALLBACK';
}

// TASK 2: Fallback coordinate (Bridgeton, MO) to prevent app crashes during demo
const FALLBACK_LOCATION: LocationResult = {
  lat: 38.74,
  lng: -90.43,
  source: 'FALLBACK'
};

/**
 * Get current location with high accuracy and timeout protection
 * @param timeout - Timeout in milliseconds (default: 10000ms = 10s)
 * @returns Promise<LocationResult>
 */
export async function getCurrentLocation(timeout: number = 10000): Promise<LocationResult> {
  // Check if geolocation is available
  if (!navigator.geolocation) {
    console.warn('⚠️ Geolocation not supported, using fallback location');
    return FALLBACK_LOCATION;
  }

  return new Promise((resolve) => {
    const timeoutId = setTimeout(() => {
      console.warn('⚠️ Location request timed out after 10s, using fallback');
      resolve(FALLBACK_LOCATION);
    }, timeout);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timeoutId);
        console.log('✅ GPS location acquired:', position.coords.latitude, position.coords.longitude);
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          source: 'GPS'
        });
      },
      (error) => {
        clearTimeout(timeoutId);
        console.warn('⚠️ Geolocation error:', error.message, '- using fallback');
        resolve(FALLBACK_LOCATION);
      },
      {
        enableHighAccuracy: true,  // Triggers fused GPS/Wi-Fi/Cellular hierarchy
        timeout: timeout,
        maximumAge: 0  // Don't use cached position
      }
    );
  });
}

/**
 * Get grid zone from GPS coordinates (simplified MGRS)
 * @param lat - Latitude
 * @param lng - Longitude
 * @returns Grid zone string (e.g., "15T")
 */
export function getGridZone(lat: number, lng: number): string {
  // Simplified MGRS zone calculation
  const zone = Math.floor((lng + 180) / 6) + 1;
  const latBand = 'CDEFGHJKLMNPQRSTUVWXX'[Math.floor((lat + 80) / 8)];
  return `${zone}${latBand || 'T'}`;
}

/**
 * Get current timestamp in ISO 8601 format
 * @returns ISO 8601 timestamp string
 */
export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}
