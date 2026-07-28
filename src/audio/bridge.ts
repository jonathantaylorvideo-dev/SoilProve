import { useMapStore } from '../store/mapStore';

export const registerAudioBridge = (lat: number = 38.627, lng: number = -90.199): void => {
  const store = useMapStore.getState() as any;
  if (typeof store.addAudioPin === 'function') {
    store.addAudioPin(lat, lng, { frequency: '120Hz' });
  }
};
