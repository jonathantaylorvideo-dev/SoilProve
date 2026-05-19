// Inside your audio analysis loop
const processAudio = (buffer: Float32Array) => {
    if (isThresholdMet(buffer)) {
        const { lat, lng } = calculateGeographicMapping(buffer);
        useMapStore.getState().addAudioPin(lat, lng, { frequency: '120Hz' });
    }
};