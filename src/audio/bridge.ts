import { useMapStore } from '../store/useMapStore';

// Call this in your processing loop
useMapStore.getState().addAudioPin(lat, lng, { frequency: '120Hz' });