import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Load demo tools for easy console access during recording
import './utils/devTools'

// Load console monitor for error suppression
import './utils/consoleMonitor'

// Suppress React DevTools warnings in demo mode
const isDemoMode = typeof window !== 'undefined' && (window.location.hostname !== 'localhost');
if (isDemoMode) {
  // Silence React DevTools in production/demo
  (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    isDisabled: true,
    supportsFiber: true,
    inject: () => {},
    onCommitFiberRoot: () => {},
    onCommitFiberUnmount: () => {},
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
