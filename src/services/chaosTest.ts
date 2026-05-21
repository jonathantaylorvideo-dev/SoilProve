import { FieldReport } from './schemaValidator';

export type ChaosTestType = 'MALFORMED_JSON' | 'NEGATIVE_VALUE' | 'API_TIMEOUT' | 'MISSING_FIELDS' | 'WRONG_TYPES' | 'INVALID_GEOPAYLOAD';

export interface ChaosTestResult {
  testId: string;
  testType: ChaosTestType;
  timestamp: string;
  passed: boolean;
  errorMessage?: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

/**
 * Chaos Testing Module for Soil_Prove Orchestrator
 * Simulates various failure scenarios to verify error handling robustness
 */

/**
 * Run a chaos test scenario
 * @param testType - The type of chaos test to run
 * @returns Promise that resolves or rejects based on test scenario
 */
export async function runChaosTest(testType: ChaosTestType): Promise<string> {
  console.log(`🔥 CHAOS TEST: Running ${testType}`);
  
  switch (testType) {
    case 'MALFORMED_JSON':
      return simulateMalformedJson();
    
    case 'NEGATIVE_VALUE':
      return simulateNegativeValue();
    
    case 'API_TIMEOUT':
      return simulateApiTimeout();
    
    case 'MISSING_FIELDS':
      return simulateMissingFields();
    
    case 'WRONG_TYPES':
      return simulateWrongTypes();
    
    case 'INVALID_GEOPAYLOAD':
      return simulateInvalidGeoPayload();
    
    default:
      throw new Error(`Unknown chaos test type: ${testType}`);
  }
}

/**
 * T001: Returns malformed JSON that violates the 5-field schema
 */
function simulateMalformedJson(): Promise<string> {
  // Missing required fields (only has 2 out of 5)
  const malformedResponse = JSON.stringify({
    nitrogenlbs: 150,
    confidence: "high"
    // Missing: peerData, historicalData, savings
  });
  
  return Promise.resolve(malformedResponse);
}

/**
 * T002: Returns valid JSON structure but with negative values
 */
function simulateNegativeValue(): Promise<string> {
  const negativeValueResponse = JSON.stringify({
    nitrogenlbs: -50,  // Invalid: negative value
    confidence: "medium",
    peerData: "Regional average: 120 lbs/acre",
    historicalData: "Last 3 years: 110, 115, 125 lbs/acre",
    savings: -100  // Invalid: negative value
  });
  
  return Promise.resolve(negativeValueResponse);
}

/**
 * T003: Simulates network timeout/failure
 */
function simulateApiTimeout(): Promise<string> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error('Network timeout: Request took too long to complete'));
    }, 100); // Simulate quick timeout for testing
  });
}

/**
 * T004: Returns JSON with missing required fields
 */
function simulateMissingFields(): Promise<string> {
  const missingFieldsResponse = JSON.stringify({
    nitrogenlbs: 120,
    confidence: "high",
    peerData: "Some data"
    // Missing: historicalData, savings
  });
  
  return Promise.resolve(missingFieldsResponse);
}

/**
 * T005: Returns JSON with wrong data types
 */
function simulateWrongTypes(): Promise<string> {
  const wrongTypesResponse = JSON.stringify({
    nitrogenlbs: "150",  // Should be number, not string
    confidence: 123,     // Should be string, not number
    peerData: "Regional data",
    historicalData: "Historical data",
    savings: "200"       // Should be number, not string
  });
  
  return Promise.resolve(wrongTypesResponse);
}

/**
 * T006: Returns JSON with invalid GeoPayload (invalid GPS coordinates)
 */
function simulateInvalidGeoPayload(): Promise<string> {
  const invalidGeoPayloadResponse = JSON.stringify({
    nitrogenlbs: 120,
    confidence: "high",
    peerData: "Regional average: 120 lbs/acre",
    historicalData: "Last 3 years: 110, 115, 125 lbs/acre",
    savings: 50,
    geoPayload: {
      gps: {
        lat: 200,  // Invalid: latitude must be between -90 and 90
        lng: -250  // Invalid: longitude must be between -180 and 180
      },
      timestamp: "2026-05-20T07:55:00Z",
      media: [
        {
          type: "image",
          url: "https://example.com/field-photo.jpg"
        }
      ],
      gridZone: "15T"
    }
  });
  
  return Promise.resolve(invalidGeoPayloadResponse);
}

/**
 * Log test result to TESTING_LOG.md
 */
export async function logTestResult(result: ChaosTestResult): Promise<void> {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const status = result.passed ? '✅ PASS' : '❌ FAIL';
  
  const logEntry = `| ${result.testId} | ${timestamp} | ${result.testType} | Verify error handling | ${status} | ${result.severity} | ${result.errorMessage || 'Test completed'} |\n`;
  
  // In browser environment, we'll just log to console
  // In Node environment, we could append to file
  console.log('📝 Test Result:', logEntry);
  
  // For browser-based logging, we'll store in localStorage
  if (typeof window !== 'undefined') {
    const existingLogs = localStorage.getItem('chaos_test_logs') || '';
    localStorage.setItem('chaos_test_logs', existingLogs + logEntry);
  }
}

/**
 * Get test metadata for UI display
 */
export function getTestMetadata(testType: ChaosTestType): { description: string; severity: string } {
  const metadata = {
    'MALFORMED_JSON': {
      description: 'Tests schema validation with incomplete JSON (missing fields)',
      severity: 'HIGH'
    },
    'NEGATIVE_VALUE': {
      description: 'Tests range validation with negative numbers',
      severity: 'MEDIUM'
    },
    'API_TIMEOUT': {
      description: 'Tests error handling for network failures',
      severity: 'HIGH'
    },
    'MISSING_FIELDS': {
      description: 'Tests validation with missing required fields',
      severity: 'HIGH'
    },
    'WRONG_TYPES': {
      description: 'Tests type validation with incorrect data types',
      severity: 'MEDIUM'
    },
    'INVALID_GEOPAYLOAD': {
      description: 'Tests GeoPayload validation with invalid GPS coordinates',
      severity: 'HIGH'
    }
  };
  
  return metadata[testType];
}

/**
 * Export all available test types for UI
 */
export const AVAILABLE_TESTS: ChaosTestType[] = [
  'MALFORMED_JSON',
  'NEGATIVE_VALUE',
  'API_TIMEOUT',
  'MISSING_FIELDS',
  'WRONG_TYPES',
  'INVALID_GEOPAYLOAD'
];
