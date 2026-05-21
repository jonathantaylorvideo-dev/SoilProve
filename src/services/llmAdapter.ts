import { fetchOpenRouter } from './adapters/openRouter';
import { validateFieldReport, FieldReport } from './schemaValidator';
import { getCombinedContext, CombinedContext } from './dataOrchestrator';

export interface AIResponse {
  success: boolean;
  data?: FieldReport;
  error?: 'LOW_CONFIDENCE' | 'VALIDATION_ERROR' | 'NETWORK_ERROR';
  message?: string;
}

/**
 * Sanitize voice input by removing filler words and cleaning up speech artifacts
 * Handles 'Tractor-Cab' conversational input
 * @param input - Raw voice transcription
 * @returns Cleaned input string
 */
export function sanitizeVoiceInput(input: string): string {
  let cleaned = input;

  // Remove common filler words (case-insensitive)
  const fillerWords = [
    /\b(um|uh|uhm|hmm)\b/gi,
    /\b(like)\b/gi,
    /\byou know\b/gi,
    /\bI mean\b/gi,
    /\bbasically\b/gi,
    /\bactually\b/gi,
    /\bso\b/gi,
    /\bwell\b/gi,
  ];

  fillerWords.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '');
  });

  // Remove multiple spaces
  cleaned = cleaned.replace(/\s+/g, ' ');

  // Remove leading/trailing whitespace
  cleaned = cleaned.trim();

  return cleaned;
}

/**
 * Build enhanced system prompt with environmental context
 * @param envContext - Combined soil and weather data
 * @returns Enhanced system prompt string
 */
function buildEnhancedSystemPrompt(envContext?: CombinedContext): string {
  const basePrompt = `You are an expert agronomic assistant. You will receive voice-transcribed data from farmers in the field.

VOICE INPUT HANDLING:
- Ignore false starts (e.g., "140... no, 150")
- Always prioritize the FINAL valid numerical value mentioned
- Handle conversational speech patterns
- Extract intent from casual language`;

  // Add environmental context if available
  let contextSection = '';
  if (envContext) {
    contextSection = `

ENVIRONMENTAL CONTEXT (Use this to justify your recommendations):
${envContext.soil.available ? `
SOIL DATA:
- Soil Type: ${envContext.soil.soilType}
- Texture: ${envContext.soil.texture}
- Drainage Class: ${envContext.soil.drainage}
- pH Level: ${envContext.soil.ph}
- Organic Matter: ${envContext.soil.organicMatter}
` : '- Soil data unavailable'}
${envContext.weather.available ? `
WEATHER DATA (NWS):
- Current Temperature: ${envContext.weather.temperature}
- Conditions: ${envContext.weather.conditions}
- Humidity: ${envContext.weather.humidity}
- Wind Speed: ${envContext.weather.windSpeed}
- Forecast: ${envContext.weather.forecast}
` : '- Weather data unavailable'}

CRITICAL: Your nitrogen prescription MUST be explicitly justified based on:
1. Soil drainage class (affects nutrient retention)
2. NWS weather risks (rain = leaching risk, heat = volatilization)
3. Current field conditions from voice input

Include this justification in the "rationale" field.`;
  }

  const schemaPrompt = `

OUTPUT SCHEMA:
You must return ONLY a raw JSON object matching this exact schema:

{
  "nitrogenlbs": number,
  "confidence": string,
  "peerData": string,
  "historicalData": string,
  "savings": number,
  "rationale": string (MUST explain why based on soil drainage and weather risks),
  "geoPayload": {
    "gps": {
      "lat": number (between -90 and 90),
      "lng": number (between -180 and 180)
    },
    "timestamp": string (ISO 8601 format),
    "media": [
      {
        "type": "image" | "video" | "audio",
        "url": string,
        "playbackUrl": string (optional)
      }
    ],
    "gridZone": string (e.g., "15T")
  }
}

CRITICAL RULES:
- Return ONLY the raw JSON object
- No conversational filler, no markdown formatting (like \`\`\`json), no introductory text
- All numeric values must be positive
- GPS coordinates must be valid (lat: -90 to 90, lng: -180 to 180)
- Every response MUST include the geoPayload with time, place, and media context
- The "rationale" field MUST reference soil drainage and weather conditions`;

  return basePrompt + contextSection + schemaPrompt;
}

/**
 * Orchestrator: Unified entry point for AI services with confidence guard.
 * Circuit breaker: Rejects low-confidence speech inputs before processing.
 * Enhanced with environmental context and voice sanitization.
 */
export async function getAIResponse(
  prompt: string, 
  confidenceScore?: number,
  lat?: number,
  lng?: number
): Promise<AIResponse> {
  // TASK 1: Strict Circuit Breaker - Kill "Nonsense" Reports
  if (confidenceScore !== undefined && confidenceScore < 0.75) {
    return {
      success: false,
      error: 'LOW_CONFIDENCE',
      message: 'Speech recognition confidence too low. Please speak clearly and try again.'
    };
  }

  try {
    // Sanitize voice input (remove filler words)
    const sanitizedPrompt = sanitizeVoiceInput(prompt);

    // Fetch environmental context if coordinates provided
    let envContext: CombinedContext | undefined;
    if (lat !== undefined && lng !== undefined) {
      envContext = await getCombinedContext(lat, lng);
    }

    // Build enhanced system prompt with context
    const systemPrompt = buildEnhancedSystemPrompt(envContext);

    // Call OpenRouter with enhanced prompt
    const rawResponse = await fetchOpenRouter(sanitizedPrompt, systemPrompt);
    const validatedReport = validateFieldReport(rawResponse);
    
    return {
      success: true,
      data: validatedReport
    };
  } catch (error: any) {
    
    // Categorize errors for better UX
    if (error.message?.includes('JSON') || error.message?.includes('schema')) {
      return {
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'AI response validation failed. Please try again.'
      };
    }
    
    return {
      success: false,
      error: 'NETWORK_ERROR',
      message: error.message || 'Network error occurred. Please check your connection.'
    };
  }
}
