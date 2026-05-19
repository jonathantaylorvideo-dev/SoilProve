import { create } from 'zustand';

interface AudioMarker {
  id: string;
  lat: number;
  lng: number;
  timestamp: number;
  metadata: any;
}

interface MapState {
  markers: AudioMarker[];
  addAudioPin: (lat: number, lng: number, metadata: any) => void;
  removeOldPins: (durationMs: number) => void;
}

export const useMapStore = create<MapState>((set) => ({
  markers: [],
  addAudioPin: (lat, lng, metadata) => 
    set((state) => ({
      markers: [...state.markers, { id: Date.now().toString(), lat, lng, timestamp: Date.now(), metadata }]
    })),
  removeOldPins: (durationMs) => 
    set((state) => ({
      markers: state.markers.filter((m) => Date.now() - m.timestamp < durationMs)
    })),
}));