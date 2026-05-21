// src/services/mediaDeviceManager.ts
export async function getAvailableDevices() {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter(d => d.kind === 'videoinput' || d.kind === 'audioinput');
}

export async function getMediaStream(deviceId?: string, kind: 'video' | 'audio' = 'video') {
  const constraints = {
    [kind]: deviceId ? { deviceId: { exact: deviceId } } : true
  };
  return await navigator.mediaDevices.getUserMedia(constraints);
}