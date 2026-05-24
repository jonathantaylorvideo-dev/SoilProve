/**
 * api.ts - The Unified API Wrapper
 * Tracks performance metrics and audits every network interaction
 * to the local telemetry ledger.
 */

export const apiCall = async (url: string, options: any) => {
  console.log(`[API CALL START] ${url}`);
  const startTime = performance.now();
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  
  try {
    const response = await fetch(url, options);
    const duration = performance.now() - startTime;
    console.log(`[API CALL SUCCESS] ${url} in ${duration}ms`);

    // Commit success to telemetry_audit.json via backend bridge
    if (backendUrl && !url.includes('/api/v1/telemetry/log')) {
      fetch(`${backendUrl}/api/v1/telemetry/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'API_SUCCESS', url, duration, status: response.status })
      }).catch(() => {}); // Silent fail for telemetry itself
    }

    return await response.json();
  } catch (err: any) {
    console.error(`[API CALL FAILED] ${url}`);
    // Commit failure to the audit trail
    if (backendUrl) {
      fetch(`${backendUrl}/api/v1/telemetry/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'API_FAILURE', url, error: err.message })
      }).catch(() => {});
    }
    throw err;
  }
};