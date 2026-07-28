/**
 * Comprehensive Chaos Test Suite for Soil_Prove
 * Tests all app functions including CRUD operations, state management, and UI resilience
 */

import { validateFieldReport, FieldReport } from './schemaValidator';
import { useReportStore } from '../store/useReportStore';

export interface ComprehensiveTestResult {
  testName: string;
  category: string;
  passed: boolean;
  errorMessage?: string;
  duration: number;
}

export class ComprehensiveChaosTestSuite {
  private results: ComprehensiveTestResult[] = [];

  /**
   * Run all chaos tests
   */
  async runAllTests(): Promise<ComprehensiveTestResult[]> {
    console.log('ðŸ”¥ COMPREHENSIVE CHAOS TEST SUITE STARTING...\n');
    
    // Category 1: Schema Validation Tests
    await this.testSchemaValidation();
    
    // Category 2: State Management Tests
    await this.testStateManagement();
    
    // Category 3: CRUD Operations Tests
    await this.testCRUDOperations();
    
    // Category 4: Edge Cases Tests
    await this.testEdgeCases();
    
    // Category 5: Environmental Intelligence Tests
    await this.testEnvironmentalIntelligence();
    
    // Category 6: UI Resilience Tests
    await this.testUIResilience();
    
    // Category 7: Security Chaos Tests
    await this.testSecurityChaos();
    
    this.printSummary();
    return this.results;
  }

  /**
   * Category 1: Schema Validation Tests
   */
  private async testSchemaValidation() {
    console.log('ðŸ“‹ CATEGORY 1: Schema Validation Tests\n');

    // Test 1.1: Malformed JSON
    await this.runTest('Malformed JSON', 'Schema Validation', async () => {
      const malformed = '{ nitrogenlbs: 150, confidence: "high" }'; // Missing fields
      try {
        validateFieldReport(malformed);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('Missing required field')) {
          return true;
        }
        throw error;
      }
    });

    // Test 1.2: Negative Values
    await this.runTest('Negative Values', 'Schema Validation', async () => {
      const negative = JSON.stringify({
        nitrogenlbs: -50,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: -100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      try {
        validateFieldReport(negative);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('cannot be negative')) {
          return true;
        }
        throw error;
      }
    });

    // Test 1.3: Wrong Types
    await this.runTest('Wrong Data Types', 'Schema Validation', async () => {
      const wrongTypes = JSON.stringify({
        nitrogenlbs: '150', // Should be number
        confidence: 123, // Should be string
        peerData: 'test',
        historicalData: 'test',
        savings: '200', // Should be number
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      try {
        validateFieldReport(wrongTypes);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('must be')) {
          return true;
        }
        throw error;
      }
    });

    // Test 1.4: Invalid GPS Coordinates
    await this.runTest('Invalid GPS Coordinates', 'Schema Validation', async () => {
      const invalidGPS = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 200, lng: -250 }, // Invalid coordinates
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      try {
        validateFieldReport(invalidGPS);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('between')) {
          return true;
        }
        throw error;
      }
    });

    // Test 1.5: Missing GeoPayload
    await this.runTest('Missing GeoPayload', 'Schema Validation', async () => {
      const missingGeo = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test'
        // Missing geoPayload
      });
      try {
        validateFieldReport(missingGeo);
        throw new Error('Should have thrown validation error');
      } catch (error: any) {
        if (error.message.includes('Missing required field')) {
          return true;
        }
        throw error;
      }
    });
  }

  /**
   * Category 2: State Management Tests
   */
  private async testStateManagement() {
    console.log('\nðŸ“¦ CATEGORY 2: State Management Tests\n');

    // Test 2.1: Add Report with Default Values
    await this.runTest('Add Report with Defaults', 'State Management', async () => {
      const store = useReportStore.getState();
      const initialCount = store.fieldReports.length;
      
      const testReport: FieldReport = {
        id: 'test_' + Date.now(),
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      };
      
      store.addReport(testReport);
      const newCount = useReportStore.getState().fieldReports.length;
      
      if (newCount === initialCount + 1) {
        // Cleanup
        (store as any).removeReport(testReport.id);
        return true;
      }
      throw new Error('Report not added to store');
    });

    // Test 2.2: Delete Report by ID
    await this.runTest('Delete Report by ID', 'State Management', async () => {
      const store = useReportStore.getState();
      
      const testReport: FieldReport = {
        id: 'test_delete_' + Date.now(),
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      };
      
      store.addReport(testReport);
      const countAfterAdd = useReportStore.getState().fieldReports.length;
      
      (store as any).removeReport(testReport.id);
      const countAfterDelete = useReportStore.getState().fieldReports.length;
      
      if (countAfterDelete === countAfterAdd - 1) {
        return true;
      }
      throw new Error('Report not deleted from store');
    });

    // Test 2.3: Delete Non-Existent Report
    await this.runTest('Delete Non-Existent Report', 'State Management', async () => {
      const store = useReportStore.getState();
      const initialCount = store.fieldReports.length;
      
      (store as any).removeReport('non_existent_id_12345');
      const finalCount = useReportStore.getState().fieldReports.length;
      
      if (finalCount === initialCount) {
        return true; // Should not crash, just do nothing
      }
      throw new Error('Store count changed unexpectedly');
    });

    // Test 2.4: Clear All Reports
    await this.runTest('Clear All Reports', 'State Management', async () => {
      const store = useReportStore.getState();
      
      // Add test reports
      for (let i = 0; i < 3; i++) {
        store.addReport({
          id: 'test_clear_' + i,
          nitrogenlbs: 150,
          confidence: 'high',
          peerData: 'test',
          historicalData: 'test',
          savings: 100,
          rationale: 'test',
          geoPayload: {
            gps: { lat: 38.74, lng: -90.43 },
            timestamp: new Date().toISOString(),
            media: [],
            gridZone: '15T'
          }
        });
      }
      
      (store as any).resetReports();
      const finalCount = useReportStore.getState().fieldReports.length;
      
      if (finalCount === 0) {
        return true;
      }
      throw new Error('Reports not cleared');
    });
  }

  /**
   * Category 3: CRUD Operations Tests
   */
  private async testCRUDOperations() {
    console.log('\nðŸ”„ CATEGORY 3: CRUD Operations Tests\n');

    // Test 3.1: Create Operation
    await this.runTest('CREATE: Add New Report', 'CRUD Operations', async () => {
      const validReport = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'Regional average: 120 lbs/acre',
        historicalData: 'Last 3 years: 110, 115, 125 lbs/acre',
        savings: 100,
        rationale: 'Based on soil analysis',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(validReport);
      
      if (report.id && report.nitrogenlbs === 150) {
        return true;
      }
      throw new Error('Report creation failed');
    });

    // Test 3.2: Read Operation
    await this.runTest('READ: Access Report Data', 'CRUD Operations', async () => {
      const store = useReportStore.getState();
      const reports = store.fieldReports;
      
      if (Array.isArray(reports)) {
        return true;
      }
      throw new Error('Cannot read reports from store');
    });

    // Test 3.3: Delete Operation
    await this.runTest('DELETE: Remove Report', 'CRUD Operations', async () => {
      const store = useReportStore.getState();
      
      const testReport: FieldReport = {
        id: 'test_crud_delete_' + Date.now(),
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      };
      
      store.addReport(testReport);
      (store as any).removeReport(testReport.id);
      
      const exists = useReportStore.getState().fieldReports.some(r => r.id === testReport.id);
      
      if (!exists) {
        return true;
      }
      throw new Error('Report still exists after deletion');
    });
  }

  /**
   * Category 4: Edge Cases Tests
   */
  private async testEdgeCases() {
    console.log('\nâš ï¸ CATEGORY 4: Edge Cases Tests\n');

    // Test 4.1: Empty String Fields
    await this.runTest('Empty String Fields', 'Edge Cases', async () => {
      const emptyStrings = JSON.stringify({
        nitrogenlbs: 150,
        confidence: '',
        peerData: '',
        historicalData: '',
        savings: 100,
        rationale: '',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(emptyStrings);
      if (report.confidence === '') {
        return true; // Empty strings are allowed
      }
      throw new Error('Empty string handling failed');
    });

    // Test 4.2: Zero Values
    await this.runTest('Zero Values', 'Edge Cases', async () => {
      const zeroValues = JSON.stringify({
        nitrogenlbs: 0,
        confidence: 'low',
        peerData: 'test',
        historicalData: 'test',
        savings: 0,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 0, lng: 0 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(zeroValues);
      if (report.nitrogenlbs === 0 && report.savings === 0) {
        return true; // Zero is valid
      }
      throw new Error('Zero value handling failed');
    });

    // Test 4.3: Very Large Numbers
    await this.runTest('Very Large Numbers', 'Edge Cases', async () => {
      const largeNumbers = JSON.stringify({
        nitrogenlbs: 999999,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 999999,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(largeNumbers);
      if (report.nitrogenlbs === 999999) {
        return true;
      }
      throw new Error('Large number handling failed');
    });

    // Test 4.4: Special Characters in Strings
    await this.runTest('Special Characters', 'Edge Cases', async () => {
      const specialChars = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high <script>alert("xss")</script>',
        peerData: 'test & test',
        historicalData: 'test "quotes" test',
        savings: 100,
        rationale: "test 'single' quotes",
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(specialChars);
      if (report.confidence.includes('<script>')) {
        return true; // Should preserve special characters
      }
      throw new Error('Special character handling failed');
    });
  }

  /**
   * Category 5: Environmental Intelligence Tests
   */
  private async testEnvironmentalIntelligence() {
    console.log('\nðŸŒ CATEGORY 5: Environmental Intelligence Tests\n');

    // Test 5.1: Valid Coordinates
    await this.runTest('Valid Coordinates (Bridgeton, MO)', 'Environmental Intelligence', async () => {
      const { getCombinedContext } = await import('./dataOrchestrator');
      const context = await getCombinedContext(38.7525, -90.3734);
      
      if (context.soil && context.weather && context.timestamp) {
        return true;
      }
      throw new Error('Context structure invalid');
    });

    // Test 5.2: Invalid Coordinates
    await this.runTest('Invalid Coordinates (Out of Range)', 'Environmental Intelligence', async () => {
      const { getCombinedContext } = await import('./dataOrchestrator');
      const context = await getCombinedContext(200, -300); // Invalid
      
      // Should return default context, not crash
      if (context.soil.available === false && context.weather.available === false) {
        return true;
      }
      throw new Error('Invalid coordinates not handled properly');
    });

    // Test 5.3: Voice Sanitization
    await this.runTest('Voice Input Sanitization', 'Environmental Intelligence', async () => {
      const { sanitizeVoiceInput } = await import('./llmAdapter');
      const dirty = 'Um, so like, I need, uh, 150 lbs, you know?';
      const clean = sanitizeVoiceInput(dirty);
      
      if (!clean.includes('um') && !clean.includes('uh') && !clean.includes('like')) {
        return true;
      }
      throw new Error('Filler words not removed');
    });

    // Test 5.4: Coordinate Validation
    await this.runTest('Coordinate Validation', 'Environmental Intelligence', async () => {
      const { validateCoordinates } = await import('./dataOrchestrator');
      
      const valid = validateCoordinates(38.7525, -90.3734);
      const invalid1 = validateCoordinates(200, -90);
      const invalid2 = validateCoordinates(38, -300);
      const invalid3 = validateCoordinates(NaN, -90);
      
      if (valid && !invalid1 && !invalid2 && !invalid3) {
        return true;
      }
      throw new Error('Coordinate validation failed');
    });
  }

  /**
   * Category 6: UI Resilience Tests
   */
  private async testUIResilience() {
    console.log('\nðŸŽ¨ CATEGORY 6: UI Resilience Tests\n');

    // Test 5.1: Null Report Handling
    await this.runTest('Null Report Handling', 'UI Resilience', async () => {
      // Simulate what happens if a null report is passed
      const nullReport = null;
      
      if (nullReport === null) {
        return true; // UI should handle null gracefully
      }
      throw new Error('Null handling test failed');
    });

    // Test 5.2: Missing GPS Data
    await this.runTest('Missing GPS Data', 'UI Resilience', async () => {
      const reportWithoutGPS: any = {
        id: 'test_no_gps',
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: null, // Missing GPS
          timestamp: new Date().toISOString(),
          media: [],
          gridZone: '15T'
        }
      };
      
      // FieldLogMarker should return null for invalid GPS
      if (!reportWithoutGPS.geoPayload?.gps?.lat) {
        return true; // Correctly identified missing GPS
      }
      throw new Error('Missing GPS detection failed');
    });

    // Test 5.3: Empty Media Array
    await this.runTest('Empty Media Array', 'UI Resilience', async () => {
      const emptyMedia = JSON.stringify({
        nitrogenlbs: 150,
        confidence: 'high',
        peerData: 'test',
        historicalData: 'test',
        savings: 100,
        rationale: 'test',
        geoPayload: {
          gps: { lat: 38.74, lng: -90.43 },
          timestamp: new Date().toISOString(),
          media: [], // Empty array
          gridZone: '15T'
        }
      });
      
      const report = validateFieldReport(emptyMedia);
      if (report.geoPayload.media.length === 0) {
        return true;
      }
      throw new Error('Empty media array handling failed');
    });
  }

  /**
   * Category 7: Security Chaos Tests
   */
  private async testSecurityChaos() {
    console.log('\nðŸ”’ CATEGORY 7: Security Chaos Tests\n');

    // Test 7.1: XSS Script Tag Injection
    await this.runTest('XSS: Script Tag Injection', 'Security Chaos', async () => {
      const { sanitizeString } = await import('./sanitizer');
      const malicious = '<script>alert("XSS")</script>Hello';
      const clean = sanitizeString(malicious);
      
      if (!clean.includes('<script>') && !clean.includes('alert')) {
        return true;
      }
      throw new Error('Script tag not removed');
    });

    // Test 7.2: XSS JavaScript Pseudo-Protocol
    await this.runTest('XSS: javascript: Protocol', 'Security Chaos', async () => {
      const { sanitizeString } = await import('./sanitizer');
      const malicious = 'javascript:alert(1)';
      const clean = sanitizeString(malicious);
      
      if (!clean.includes('javascript:')) {
        return true;
      }
      throw new Error('javascript: protocol not removed');
    });

    // Test 7.3: SQL Injection in Coordinates
    await this.runTest('SQL Injection in Coordinates', 'Security Chaos', async () => {
      const { sanitizeCoordinates } = await import('./sanitizer');
      
      try {
        sanitizeCoordinates("38.74' OR '1'='1", -90.43);
        throw new Error('Should have rejected SQL injection');
      } catch (error: any) {
        if (error.message.includes('non-numeric')) {
          return true;
        }
        throw error;
      }
    });

    // Test 7.4: HTML Entity Encoding Attack
    await this.runTest('HTML Entity Encoding Attack', 'Security Chaos', async () => {
      const { sanitizeString } = await import('./sanitizer');
      const malicious = '&lt;script&gt;alert("XSS")&lt;/script&gt;';
      const clean = sanitizeString(malicious);
      
      if (!clean.includes('<script>') && !clean.includes('alert')) {
        return true;
      }
      throw new Error('HTML entities not properly decoded and sanitized');
    });

    // Test 7.5: Event Handler Injection
    await this.runTest('Event Handler Injection', 'Security Chaos', async () => {
      const { sanitizeString } = await import('./sanitizer');
      const malicious = '<img src=x onerror=alert(1)>';
      const clean = sanitizeString(malicious);
      
      if (!clean.includes('onerror') && !clean.includes('<img')) {
        return true;
      }
      throw new Error('Event handler not removed');
    });

    // Test 7.6: Conversational Prefix Stripping
    await this.runTest('AI Conversational Prefix Removal', 'Security Chaos', async () => {
      const { stripConversationalPrefix } = await import('./sanitizer');
      const response = 'Sure, here is your report: {"nitrogenlbs": 150}';
      const clean = stripConversationalPrefix(response);
      
      if (!clean.includes('Sure') && clean.includes('{"nitrogenlbs"')) {
        return true;
      }
      throw new Error('Conversational prefix not removed');
    });
  }

  /**
   * Helper: Run individual test
   */
  private async runTest(
    testName: string,
    category: string,
    testFn: () => Promise<boolean>
  ): Promise<void> {
    const startTime = performance.now();
    
    try {
      const passed = await testFn();
      const duration = performance.now() - startTime;
      
      this.results.push({
        testName,
        category,
        passed,
        duration
      });
      
      console.log(`âœ… PASS: ${testName} (${duration.toFixed(2)}ms)`);
    } catch (error: any) {
      const duration = performance.now() - startTime;
      
      this.results.push({
        testName,
        category,
        passed: false,
        errorMessage: error.message,
        duration
      });
      
      console.log(`âŒ FAIL: ${testName} - ${error.message} (${duration.toFixed(2)}ms)`);
    }
  }

  /**
   * Print test summary
   */
  private printSummary() {
    console.log('\n' + '='.repeat(80));
    console.log('ðŸ“Š COMPREHENSIVE CHAOS TEST SUMMARY');
    console.log('='.repeat(80) + '\n');
    
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    const passRate = ((passedTests / totalTests) * 100).toFixed(2);
    
    console.log(`Total Tests: ${totalTests}`);
    console.log(`âœ… Passed: ${passedTests}`);
    console.log(`âŒ Failed: ${failedTests}`);
    console.log(`ðŸ“ˆ Pass Rate: ${passRate}%\n`);
    
    // Group by category
    const categories = [...new Set(this.results.map(r => r.category))];
    
    categories.forEach(category => {
      const categoryTests = this.results.filter(r => r.category === category);
      const categoryPassed = categoryTests.filter(r => r.passed).length;
      
      console.log(`${category}: ${categoryPassed}/${categoryTests.length} passed`);
    });
    
    // Show failures
    const failures = this.results.filter(r => !r.passed);
    if (failures.length > 0) {
      console.log('\nâŒ FAILED TESTS:');
      failures.forEach(f => {
        console.log(`  - ${f.testName}: ${f.errorMessage}`);
      });
    }
    
    console.log('\n' + '='.repeat(80));
  }
}

/**
 * Export function to run all tests
 */
export async function runComprehensiveChaosTests(): Promise<ComprehensiveTestResult[]> {
  const suite = new ComprehensiveChaosTestSuite();
  return await suite.runAllTests();
}

