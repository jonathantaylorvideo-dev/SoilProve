import React, { useState, useEffect } from 'react';
import { useMap, useMapEvents, Polygon, CircleMarker } from 'react-leaflet';
import { upsertField } from '../services/fieldService';

type EditorState = 'IDLE' | 'BUILDING' | 'NAMING' | 'SAVING';

/**
 * BoundaryEditor: A state-machine driven GIS construction tool.
 */
export const BoundaryEditor: React.FC<{ active: boolean }> = ({ active }) => {
  const map = useMap();
  const [status, setStatus] = useState<EditorState>('IDLE');
  const [points, setPoints] = useState<[number, number][]>([]);

  // State Transition logic
  useEffect(() => {
    if (active && status === 'IDLE') {
      setStatus('BUILDING');
      // Restore vertex count to the HUD engine
      window.dispatchEvent(new CustomEvent('field-building-count-update', { detail: points.length }));
      // Trigger Satellite View via global event
      window.dispatchEvent(new CustomEvent('toggle-map-layer', { detail: 'satellite' }));
    } else if (!active && status !== 'SAVING') {
      setStatus('IDLE');
      setPoints([]);
    }
  }, [active]);

  // Interaction Logic: Capture clicks and drop markers at map center (reticle position)
  useMapEvents({
    click() {
      if (status !== 'BUILDING') return;
      
      const center = map.getCenter();
      const newPoint: [number, number] = [center.lat, center.lng];
      const updatedPoints = [...points, newPoint];
      
      setPoints(updatedPoints);

      // Update the Engine HUD with the current vertex count
      window.dispatchEvent(new CustomEvent('field-building-count-update', { detail: updatedPoints.length }));
    },
  });

  const handleSave = async () => {
    if (points.length < 3) return;
    
    const name = window.prompt("Enter a unique name for this Field Matrix:");
    if (!name) return;

    setStatus('SAVING');
    const { error } = await upsertField({
      name,
      points,
      metadata: { area_estimated: true, source: 'Tractor-Cab Editor' }
    });

    if (error) {
      alert(`Sync Failed: ${error}`);
      setStatus('BUILDING');
    } else {
      // Commit to local store and reset
      // useMapStore.getState().addFieldBoundary({ name, points });
      window.dispatchEvent(new CustomEvent('toggle-field-building', { detail: false }));
      setStatus('IDLE');
      setPoints([]);
    }
  };

  // Persistence Logic: Listen for save/cancel commands from the HUD Engine
  useEffect(() => {
    const onSave = () => { if (points.length >= 3) handleSave(); };
    const onCancel = () => { setStatus('IDLE'); }; // Non-destructive: hide UI only

    window.addEventListener('save-field-construction', onSave);
    window.addEventListener('cancel-field-construction', onCancel);

    return () => {
      window.removeEventListener('save-field-construction', onSave);
      window.removeEventListener('cancel-field-construction', onCancel);
    };
  }, [points, status]);

  if (status === 'IDLE') return null;

  return (
    <>
      {/* Drafting Overlay: Muted Teal (Dark Green) for improved readability against satellite */}
      <Polygon positions={points} pathOptions={{ color: '#1F5A5B', fillColor: '#1F5A5B', fillOpacity: 0.2, weight: 3 }} />
      {points.map((p, i) => (
        <CircleMarker key={i} center={p} radius={6} pathOptions={{ color: '#1F5A5B', fillColor: '#FFFFFF', fillOpacity: 1, weight: 3 }} />
      ))}
      
      {/* Manual Save Trigger via internal Map HUD would go here if not handled by Engine */}
    </>
  );
};