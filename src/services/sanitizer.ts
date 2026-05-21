/**
 * Security Gatekeeper & Sanitization Layer
 * Protects against XSS, injection attacks, and malicious input
 * All data must pass through this layer before entering the store or being rendered
 */

/**
 * Strip all potential XSS vectors from string input
 * Removes: script tags, HTML entities, javascript: pseudo-protocols, event handlers
 * @param input - Raw string input
 * @returns Sanitized string safe for DOM rendering
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }

  let sanitized = input;

  // Remove script tags (case-insensitive, with or without attributes)
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove all HTML tags
  sanitized = sanitized.replace(/<[^>]*>/g, '');
  
  // Remove javascript: pseudo-protocol
  sanitized = sanitized.replace(/javascript:/gi, '');
  
  // Remove data: pseudo-protocol (can be used for XSS)
  sanitized = sanitized.replace(/data:/gi, '');
  
  // Remove vbscript: pseudo-protocol
  sanitized = sanitized.replace(/vbscript:/gi, '');
  
  // Remove on* event handlers (onclick, onerror, etc.)
  sanitized = sanitized.replace(/\bon\w+\s*=/gi, '');
  
  // Decode HTML entities to prevent double-encoding attacks
  sanitized = sanitized
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&amp;/g, '&');
  
  // Re-apply HTML tag removal after decoding (in case entities encoded tags)
  sanitized = sanitized.replace(/<[^>]*>/g, '');
  
  // Remove any remaining javascript: after entity decoding
  sanitized = sanitized.replace(/javascript:/gi, '');

  return sanitized.trim();
}

/**
 * Sanitize numeric input - only allow valid numbers
 * Rejects any non-numeric characters
 * @param input - Input that should be a number
 * @returns Sanitized number or throws error
 */
export function sanitizeNumeric(input: any): number {
  // If already a number, validate it
  if (typeof input === 'number') {
    if (isNaN(input) || !isFinite(input)) {
      throw new Error('Invalid numeric value: NaN or Infinity');
    }
    return input;
  }

  // If string, try to parse
  if (typeof input === 'string') {
    // Check for any non-numeric characters (except decimal point and minus sign)
    if (!/^-?\d+(\.\d+)?$/.test(input.trim())) {
      throw new Error(`Invalid numeric input: contains non-numeric characters`);
    }
    
    const parsed = parseFloat(input);
    if (isNaN(parsed) || !isFinite(parsed)) {
      throw new Error('Invalid numeric value after parsing');
    }
    return parsed;
  }

  throw new Error('Input must be a number or numeric string');
}

/**
 * Sanitize GPS coordinates with strict validation
 * Only allows valid latitude/longitude values
 * @param lat - Latitude
 * @param lng - Longitude
 * @returns Sanitized coordinates or throws error
 */
export function sanitizeCoordinates(lat: any, lng: any): { lat: number; lng: number } {
  // Sanitize as numeric first
  const sanitizedLat = sanitizeNumeric(lat);
  const sanitizedLng = sanitizeNumeric(lng);

  // Validate ranges
  if (sanitizedLat < -90 || sanitizedLat > 90) {
    throw new Error(`Invalid latitude: ${sanitizedLat} (must be between -90 and 90)`);
  }

  if (sanitizedLng < -180 || sanitizedLng > 180) {
    throw new Error(`Invalid longitude: ${sanitizedLng} (must be between -180 and 180)`);
  }

  return {
    lat: sanitizedLat,
    lng: sanitizedLng
  };
}

/**
 * Sanitize entire FieldReport object
 * Applies appropriate sanitization to each field
 * @param report - Raw report object
 * @returns Sanitized report object
 */
export function sanitizeFieldReport(report: any): any {
  return {
    id: sanitizeString(report.id || ''),
    nitrogenlbs: sanitizeNumeric(report.nitrogenlbs),
    confidence: sanitizeString(report.confidence),
    peerData: sanitizeString(report.peerData),
    historicalData: sanitizeString(report.historicalData),
    savings: sanitizeNumeric(report.savings),
    rationale: sanitizeString(report.rationale), // Critical: sanitize AI-generated text
    geoPayload: {
      gps: sanitizeCoordinates(
        report.geoPayload?.gps?.lat,
        report.geoPayload?.gps?.lng
      ),
      timestamp: sanitizeString(report.geoPayload?.timestamp || ''),
      media: Array.isArray(report.geoPayload?.media) 
        ? report.geoPayload.media.map((item: any) => ({
            type: sanitizeString(item.type),
            url: sanitizeString(item.url),
            playbackUrl: item.playbackUrl ? sanitizeString(item.playbackUrl) : undefined
          }))
        : [],
      gridZone: sanitizeString(report.geoPayload?.gridZone || '')
    }
  };
}

/**
 * Detect potential SQL injection patterns
 * @param input - String to check
 * @returns true if suspicious patterns detected
 */
export function detectSQLInjection(input: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
    /(--|\;|\/\*|\*\/)/g,
    /(\bOR\b.*=.*)/gi,
    /(\bAND\b.*=.*)/gi,
    /(UNION.*SELECT)/gi,
  ];

  return sqlPatterns.some(pattern => pattern.test(input));
}

/**
 * Comprehensive security check for any input
 * @param input - Input to validate
 * @returns true if input passes security checks
 */
export function securityCheck(input: string): boolean {
  // Check for XSS vectors
  const xssPatterns = [
    /<script/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe/gi,
    /<object/gi,
    /<embed/gi,
  ];

  const hasXSS = xssPatterns.some(pattern => pattern.test(input));
  const hasSQL = detectSQLInjection(input);

  if (hasXSS || hasSQL) {
    console.warn('🚨 Security threat detected and blocked:', input.substring(0, 50));
    return false;
  }

  return true;
}

/**
 * Strip conversational prefix from AI responses
 * Handles cases like "Sure, here is your report: { ... }"
 * @param response - Raw AI response
 * @returns Clean JSON string
 */
export function stripConversationalPrefix(response: string): string {
  // Remove common conversational prefixes
  const prefixPatterns = [
    /^(Sure,?|Here is|Here's|Okay,?|Alright,?|Got it,?)\s*/gi,
    /^(Here is your|Here's your|Your)\s+(report|analysis|data):\s*/gi,
    /^(I've|I have)\s+(created|generated|prepared)\s+/gi,
  ];

  let cleaned = response;
  prefixPatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '');
  });

  return cleaned.trim();
}
