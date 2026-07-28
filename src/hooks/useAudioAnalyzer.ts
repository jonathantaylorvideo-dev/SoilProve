import { useMapStore } from '../store/mapStore';

const isThresholdMet = (buffer: Float32Array): boolean => {
  return buffer.length > 0 && buffer.some((val) => Math.abs(val) > 0.1);
};

const calculateGeographicMapping = (_buffer: Float32Array): { lat: number; lng: number } => {
  return { lat: 38.627, lng: -90.199 };
};

export const processAudio = (buffer: Float32Array): void => {
  if (isThresholdMet(buffer)) {
    const { lat, lng } = calculateGeographicMapping(buffer);
    const store = useMapStore.getState() as any;
    if (typeof store.addAudioPin === 'function') {
      store.addAudioPin(lat, lng, { frequency: '120Hz' });
    }
  }
};
