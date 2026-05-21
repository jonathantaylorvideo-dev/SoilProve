/**
 * Global Application Configuration
 * 
 * Single source of truth for app-wide settings.
 * All components import from this file to ensure synchronization.
 */

export const APP_CONFIG = {
  /**
   * IS_DEMO_MODE: Controls hardware access and data sources across the entire application
   * 
   * When true (Demo Mode):
   * - Hardware decoupled (no camera/microphone access)
   * - MediaCapture shows "Add Manual Report" button
   * - DataOrchestrator returns stable demo data (no API calls)
   * - Perfect for stable demo recordings with zero network errors
   * 
   * When false (Production Mode):
   * - Full camera/microphone access enabled
   * - MediaCapture shows camera preview and recording UI
   * - DataOrchestrator attempts live API calls (with fallback)
   * - Perfect for real-world usage with actual media capture
   * 
   * To switch modes:
   * 1. Change this flag (true/false)
   * 2. Save the file
   * 3. Refresh your browser (F5)
   * 4. Verify the mode change in the console
   */
  IS_DEMO_MODE: false,
} as const;

/**
 * Usage Examples:
 * 
 * // In any component or service:
 * import { APP_CONFIG } from '../config/appConfig';
 * 
 * if (APP_CONFIG.IS_DEMO_MODE) {
 *   // Demo mode logic
 * } else {
 *   // Production mode logic
 * }
 */

