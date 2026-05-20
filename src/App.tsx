import React from 'react';
import SoilProveLayout from './components/SoilProveLayout';
// If you have global CSS (like Tailwind imports), ensure they are still imported here or in main.tsx
import './index.css'; 

function App() {
  return (
    // The layout component handles the full-screen sizing (h-screen w-screen)
    <SoilProveLayout />
  );
}

export default App;