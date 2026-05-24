/**
 * Global Application Configuration
 * 
 * Single source of truth for app-wide settings.
 * All components import from this file to ensure synchronization.
 */

export const APP_CONFIG = {
  /**
   * HARDWARE_ENABLED: Controls access to local device hardware (Camera/Mic)
   * 
   * - Set to false in constrained testing environments to bypass permission requests.
   * - Set to true for production field deployment.
   */
  HARDWARE_ENABLED: true,

  /**
   * IS_DEMO_MODE: Toggles between manual report simulation and real hardware capture.
   * 
   * - true: Decouples hardware, allows adding manual reports for demo purposes.
   * - false: Enables full multimodal camera/video/audio ingestion.
   */
  IS_DEMO_MODE: false,
} as const;

/**
 * Usage Examples:
 * 
 * import { APP_CONFIG } from '@/config/appConfig';
 *
 * if (!APP_CONFIG.HARDWARE_ENABLED) {
 *   // Bypassed logic (Testing/Simulations)
 * }
 */
