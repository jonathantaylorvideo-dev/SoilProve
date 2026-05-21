/**
 * Media Device Manager
 * Final production-ready version for Soil Prove Demo.
 * Hardware-agnostic enumeration and stream lifecycle.
 */

// 1. Enumerate and filter devices
export async function getAvailableDevices(): Promise<MediaDeviceInfo[]> {
  try {
    // Request permission first, otherwise labels will be empty
    await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter(d => d.kind === 'videoinput');
  } catch (err) {
    console.error("❌ Permission denied or hardware missing:", err);
    return [];
  }
}

// 2. Stream handling with loose constraints to prevent OverconstrainedError
export async function getMediaStream(deviceId: string, kind: 'video' | 'audio'): Promise<MediaStream> {
  // Use explicit constraint objects. If a specific deviceId is provided, 
  // we attempt to use it. If that fails, the catch block provides a generic fallback.
  const constraints: MediaStreamConstraints = kind === 'video' 
    ? { video: { deviceId: { exact: deviceId } } }
    : { audio: { deviceId: { exact: deviceId } } };

  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (err) {
    console.warn(`❌ Precise constraint failed for ${kind}, trying generic hardware fallback...`);
    // FALLBACK: If specific constraints (like deviceId) fail, 
    // request any device of that type to ensure the demo continues.
    return await navigator.mediaDevices.getUserMedia(
      kind === 'video' ? { video: true } : { audio: true }
    );
  }
}