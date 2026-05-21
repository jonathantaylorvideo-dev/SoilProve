import { sanitizeFieldReport, stripConversationalPrefix } from './sanitizer';

export interface MediaItem {
  type: 'image' | 'video' | 'audio';
  url: string;
  playbackUrl?: string;
}

export interface GeoPayload {
  gps: {
    lat: number;
    lng: number;
  };
  timestamp: string;
  media: MediaItem[];
  gridZone: string;
}

export interface FieldReport {
  id: string;  // Unique identifier for CRUD operations
  nitrogenlbs: number;
  confidence: string;
  peerData: string;
  historicalData: string;
  savings: number;
  rationale: string;  // The "Why" behind the "What" - explains the reasoning
  geoPayload: GeoPayload;
}

export function validateFieldReport(rawResponse: string): FieldReport {
  try {
    // SECURITY: Strip conversational prefix (e.g., "Sure, here is your report: {...}")
    let cleanedResponse = stripConversationalPrefix(rawResponse);
    
    // Clean potential markdown formatting often returned by LLMs
    cleanedResponse = cleanedResponse
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .trim();

    // SECURITY: Strict JSON-Only Policy - Extract ONLY the JSON object
    const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON object found in response - Strict JSON-Only policy enforced");
    }

    // Parse the JSON
    const data = JSON.parse(jsonMatch[0]);
    
    // SECURITY: Sanitize all fields before validation
    const sanitizedData = sanitizeFieldReport(data);

    // Validate all required fields exist (use sanitized data)
    const requiredFields = ['nitrogenlbs', 'confidence', 'peerData', 'historicalData', 'savings', 'rationale', 'geoPayload'];
    for (const field of requiredFields) {
      if (!(field in sanitizedData)) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Type validation for numeric fields (use sanitized data)
    if (typeof sanitizedData.nitrogenlbs !== 'number' || typeof sanitizedData.savings !== 'number') {
      throw new Error("Invalid schema: nitrogenlbs and savings must be numbers.");
    }

    // Type validation for string fields (use sanitized data)
    if (typeof sanitizedData.confidence !== 'string' || typeof sanitizedData.peerData !== 'string' || typeof sanitizedData.historicalData !== 'string' || typeof sanitizedData.rationale !== 'string') {
      throw new Error("Invalid schema: confidence, peerData, historicalData, and rationale must be strings.");
    }

    // Range validation (business logic) - use sanitized data
    if (sanitizedData.nitrogenlbs < 0 || sanitizedData.savings < 0) {
      throw new Error("Invalid values: nitrogenlbs and savings cannot be negative.");
    }

    // Validate GeoPayload structure (use sanitized data)
    if (typeof sanitizedData.geoPayload !== 'object' || sanitizedData.geoPayload === null) {
      throw new Error("Invalid schema: geoPayload must be an object.");
    }

    // Validate GPS coordinates (use sanitized data)
    if (!sanitizedData.geoPayload.gps || typeof sanitizedData.geoPayload.gps !== 'object') {
      throw new Error("Invalid schema: geoPayload.gps must be an object.");
    }
    if (typeof sanitizedData.geoPayload.gps.lat !== 'number' || typeof sanitizedData.geoPayload.gps.lng !== 'number') {
      throw new Error("Invalid schema: geoPayload.gps.lat and lng must be numbers.");
    }
    if (sanitizedData.geoPayload.gps.lat < -90 || sanitizedData.geoPayload.gps.lat > 90) {
      throw new Error("Invalid values: geoPayload.gps.lat must be between -90 and 90.");
    }
    if (sanitizedData.geoPayload.gps.lng < -180 || sanitizedData.geoPayload.gps.lng > 180) {
      throw new Error("Invalid values: geoPayload.gps.lng must be between -180 and 180.");
    }

    // Validate timestamp (use sanitized data)
    if (typeof sanitizedData.geoPayload.timestamp !== 'string' || !sanitizedData.geoPayload.timestamp) {
      throw new Error("Invalid schema: geoPayload.timestamp must be a non-empty string.");
    }

    // Validate media array (use sanitized data)
    if (!Array.isArray(sanitizedData.geoPayload.media)) {
      throw new Error("Invalid schema: geoPayload.media must be an array.");
    }
    for (let i = 0; i < sanitizedData.geoPayload.media.length; i++) {
      const mediaItem = sanitizedData.geoPayload.media[i];
      if (typeof mediaItem !== 'object' || mediaItem === null) {
        throw new Error(`Invalid schema: geoPayload.media[${i}] must be an object.`);
      }
      if (!['image', 'video', 'audio'].includes(mediaItem.type)) {
        throw new Error(`Invalid schema: geoPayload.media[${i}].type must be 'image', 'video', or 'audio'.`);
      }
      if (typeof mediaItem.url !== 'string' || !mediaItem.url) {
        throw new Error(`Invalid schema: geoPayload.media[${i}].url must be a non-empty string.`);
      }
      if (mediaItem.playbackUrl !== undefined && typeof mediaItem.playbackUrl !== 'string') {
        throw new Error(`Invalid schema: geoPayload.media[${i}].playbackUrl must be a string if provided.`);
      }
    }

    // Validate gridZone (use sanitized data)
    if (typeof sanitizedData.geoPayload.gridZone !== 'string' || !sanitizedData.geoPayload.gridZone) {
      throw new Error("Invalid schema: geoPayload.gridZone must be a non-empty string.");
    }

    // Return SANITIZED validated object (explicit construction for type safety)
    // Generate unique ID for CRUD operations
    const id = `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // SECURITY: Return sanitized data, not original data
    return {
      id,
      ...sanitizedData
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("AI output was not valid JSON.");
    }
    throw error;
  }
}
