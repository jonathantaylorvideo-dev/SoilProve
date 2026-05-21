/**
 * Development Tools for Demo Recording
 * Provides quick access to demo reset and debugging functions
 */

/**
 * Clear all demo data from localStorage
 * Use this between demo takes to reset to fresh state
 */
export function clearDemoData(): void {
  localStorage.removeItem('soil-prove-storage');
  console.log('✅ Demo data cleared! Refresh page to see 3 fresh mock reports.');
}

/**
 * Clear specific storage keys
 */
export function clearStorage(key: string): void {
  localStorage.removeItem(key);
  console.log(`✅ Cleared: ${key}`);
}

/**
 * View all localStorage data
 */
export function viewStorageData(): void {
  const data = localStorage.getItem('soil-prove-storage');
  if (data) {
    console.log('📦 Current Storage Data:', JSON.parse(data));
  } else {
    console.log('📦 No storage data found');
  }
}

/**
 * Clear error state (from console monitor)
 */
export function clearErrors(): void {
  // Import dynamically to avoid circular dependencies
  import('./consoleMonitor').then(({ clearErrors }) => {
    clearErrors();
  });
}

/**
 * Add manual report (for demo mode - hardware decoupled)
 */
export function addManualReport(title?: string, lat?: number, lng?: number): void {
  // Import dynamically to avoid circular dependencies
  import('../store/useReportStore').then(({ useReportStore }) => {
    const store = useReportStore.getState();
    
    const newReport = {
      id: 'manual_' + Date.now(),
      nitrogenlbs: 150,
      confidence: 'High',
      peerData: title || 'Manual entry - Demo Mode',
      historicalData: 'Manual entry',
      savings: 100,
      rationale: 'Manually added report for demo purposes. Hardware decoupled for stable recording.',
      geoPayload: {
        gps: {
          lat: lat || 38.736834,
          lng: lng || -90.413056
        },
        timestamp: new Date().toISOString(),
        media: [],
        gridZone: '15T'
      }
    };
    
    store.addReport(newReport);
    console.log('✅ Manual report added:', newReport.id);
  });
}

/**
 * Reset demo state (calls store.demoReset())
 */
export function demoReset(): void {
  import('../store/useReportStore').then(({ useReportStore }) => {
    const store = useReportStore.getState();
    store.demoReset();
    console.log('✅ Demo state reset! Refresh page to see changes.');
  });
}

/**
 * Export demo tools to window for easy console access
 */
if (typeof window !== 'undefined') {
  (window as any).demoTools = {
    clearDemoData,
    clearStorage,
    viewStorageData,
    clearErrors,
    addManualReport,
    demoReset,
    help: () => {
      console.log(`
🎬 DEMO TOOLS - Quick Reference

Available Commands:
  demoTools.clearDemoData()              - Clear all reports, reset to 3 mock reports
  demoTools.demoReset()                  - Reset to hardcoded Bridgeton coordinates
  demoTools.addManualReport(title, lat, lng) - Add manual report (hardware decoupled)
  demoTools.viewStorageData()            - View current localStorage data
  demoTools.clearStorage(key)            - Clear specific storage key
  demoTools.clearErrors()                - Clear error state (suppress duplicates)
  demoTools.help()                       - Show this help message

Quick Reset Between Takes:
  1. Run: demoTools.demoReset()
  2. Refresh page (F5)
  3. ✅ Fresh demo with 3 reports at Bridgeton coordinates!

Storage Keys:
  - 'soil-prove-storage' : Main report data
      `);
    }
  };
  
  console.log('🎬 Demo Tools loaded! Type "demoTools.help()" for commands.');
}
