import { useMapStore } from '../store/mapStore';

export const initAudioEvents = (): void => {
  import('./consoleMonitor').then(({ clearErrors }) => {
    try {
      clearErrors();
    } catch (e) {
      console.error(e);
    }
  });

  const store = useMapStore.getState() as any;
  if (typeof store.reset === 'function') {
    store.reset();
  }
};
