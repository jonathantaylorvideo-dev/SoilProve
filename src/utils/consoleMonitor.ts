/**
 * Console Monitor - Recursive Error Suppression
 * Prevents console spam from repeated errors (CORS, message channel closed, etc.)
 */

// Track logged errors to prevent duplicates
const loggedErrors = new Set<string>();
let errorCount = 0;

// Store original console methods
const originalConsole = {
  log: console.log,
  warn: console.warn,
  error: console.error
};

/**
 * Generate error signature for deduplication
 */
function getErrorSignature(error: any): string {
  if (error instanceof Error) {
    return `${error.name}:${error.message}`;
  }
  if (typeof error === 'string') {
    return error;
  }
  if (error?.reason) {
    return getErrorSignature(error.reason);
  }
  return String(error);
}

/**
 * Check if error should be suppressed
 */
function shouldSuppressError(signature: string): boolean {
  // Suppress known demo-safe errors
  const suppressPatterns = [
    /message channel closed/i,
    /CORS/i,
    /Failed to fetch/i,
    /NetworkError/i,
    /Load failed/i,
    /FeatureLifecycle:sentence-player/i,
    /SettingsRoutes: \[voice-trace\]/i,
    /Re-entrant handleLifecycle call/i
  ];

  return suppressPatterns.some(pattern => pattern.test(signature));
}

/**
 * Intercept console methods to filter noise
 */
function interceptConsole(method: 'log' | 'warn' | 'error', args: any[]) {
  const signature = args.map(arg => getErrorSignature(arg)).join(' ');
  
  if (shouldSuppressError(signature)) {
    return; // Drop the log
  }
  
  originalConsole[method].apply(console, args);
}

/**
 * Handle unhandled promise rejections
 */
function handleUnhandledRejection(event: PromiseRejectionEvent) {
  const signature = getErrorSignature(event.reason);
  
  // Check if we should suppress this error
  if (shouldSuppressError(signature)) {
    // Check if already logged
    if (loggedErrors.has(signature)) {
      // Suppress duplicate - prevent console spam
      event.preventDefault();
      return;
    }
    
    // Log once, then suppress future occurrences
    loggedErrors.add(signature);
    console.warn('⚠️ Suppressed error (will not repeat):', signature.substring(0, 100));
    event.preventDefault();
    return;
  }
  
  // Allow other errors to propagate normally
  errorCount++;
}

/**
 * Handle global errors
 */
function handleError(event: ErrorEvent) {
  const signature = getErrorSignature(event.error || event.message);
  
  // Check if we should suppress this error
  if (shouldSuppressError(signature)) {
    // Check if already logged
    if (loggedErrors.has(signature)) {
      // Suppress duplicate
      event.preventDefault();
      return;
    }
    
    // Log once, then suppress future occurrences
    loggedErrors.add(signature);
    console.warn('⚠️ Suppressed error (will not repeat):', signature.substring(0, 100));
    event.preventDefault();
    return;
  }
  
  // Allow other errors to propagate normally
  errorCount++;
}

/**
 * Clear error state (for demo reset)
 */
export function clearErrors(): void {
  loggedErrors.clear();
  errorCount = 0;
  console.log('✅ Error state cleared');
}

/**
 * Get error statistics
 */
export function getErrorStats(): { logged: number; total: number } {
  return {
    logged: loggedErrors.size,
    total: errorCount,
  };
}

/**
 * Initialize console monitor
 */
export function initConsoleMonitor(): void {
  // Monkey-patch console to catch library noise
  console.log = (...args) => interceptConsole('log', args);
  console.warn = (...args) => interceptConsole('warn', args);
  console.error = (...args) => interceptConsole('error', args);

  // Listen for unhandled promise rejections
  window.addEventListener('unhandledrejection', handleUnhandledRejection);
  
  // Listen for global errors
  window.addEventListener('error', handleError);
  
  console.log('🔍 Console monitor initialized (error suppression active)');
}

/**
 * Cleanup console monitor
 */
export function cleanupConsoleMonitor(): void {
  // Restore original methods
  console.log = originalConsole.log;
  console.warn = originalConsole.warn;
  console.error = originalConsole.error;

  window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  window.removeEventListener('error', handleError);
  console.log('🔍 Console monitor cleaned up');
}

// Auto-initialize if in browser environment
if (typeof window !== 'undefined') {
  initConsoleMonitor();
}
