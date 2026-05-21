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
  addMarker: (marker: { id: string, lat: number, lng: number, metadata: any }) => void;
  removeOldPins: (durationMs: number) => void;
}

export const useMapStore = create<MapState>((set) => ({
  markers: [],
  addMarker: (marker) => 
    set((state) => ({
      markers: [...state.markers, { ...marker, timestamp: Date.now() }]
    })),
  removeOldPins: (durationMs) => 
    set((state) => ({
      markers: state.markers.filter((m) => Date.now() - m.timestamp < durationMs)
    })),
}));