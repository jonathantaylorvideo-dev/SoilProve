// In your UI component (e.g., MapComponent.tsx)
useEffect(() => {
  const onAudioData = (data: any) => {
    useMapStore.getState().addAudioPin(data.lat, data.lng, data.meta);
  };
  
  window.addEventListener('audio-pin-trigger', onAudioData);
  return () => window.removeEventListener('audio-pin-trigger', onAudioData);
}, []);