import { create } from 'zustand';

export interface MapState {
  addAudioPin: (lat: number, lng: number, meta: Record<string, any>) => void;
  [key: string]: any;
}

export const useMapStore = create<MapState>(() => ({
  addAudioPin: () => {},
}));
