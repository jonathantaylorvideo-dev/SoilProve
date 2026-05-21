/**
 * Console Monitor - Recursive Error Suppression
 * Prevents console spam from repeated errors (CORS, message channel closed, etc.)
 */

// Track logged errors to prevent duplicates
const loggedErrors = new Set<string>();
let errorCount = 0;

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
  ];

  return suppressPatterns.some(pattern => pattern.test(signature));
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
  window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  window.removeEventListener('error', handleError);
  console.log('🔍 Console monitor cleaned up');
}

// Auto-initialize if in browser environment
if (typeof window !== 'undefined') {
  initConsoleMonitor();
}
