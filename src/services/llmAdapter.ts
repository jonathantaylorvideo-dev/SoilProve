import { fetchLLMResponse } from './openRouterService';
import { validateFieldReport, FieldReport } from './schemaValidator';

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
 * Build system prompt for field report generation
 * @returns System prompt string
 */
function buildSystemPrompt(context?: any): string {
  let prompt = `You are an expert agronomic assistant. You will receive voice-transcribed data from farmers in the field.

VOICE INPUT HANDLING:
- Ignore false starts (e.g., "140... no, 150")
- Always prioritize the FINAL valid numerical value mentioned
- Handle conversational speech patterns
- Extract intent from casual language

ENVIRONMENTAL CONTEXT:
${context ? JSON.stringify(context, null, 2) : 'No specific ground-truth data available for this location.'}
Use the above context to validate or adjust the farmer's observations.

AGRONOMIC LOGIC:
- Calculate potential savings (Target $15-25/acre) based on input.
- Include PEER VALIDATION: Reference neighboring farm trends to reduce yield-risk aversion.

OUTPUT SCHEMA:
You must return ONLY a raw JSON object matching this exact schema:

{
  "nitrogenlbs": number,
  "confidence": string,
  "peerData": string,
  "historicalData": string,
  "savings": number,
  "rationale": string,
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
- No conversational filler, no markdown formatting (DO NOT use \`\`\`json blocks), no introductory text
- All numeric values must be positive
- GPS coordinates must be valid (lat: -90 to 90, lng: -180 to 180)
- Every response MUST include the geoPayload with time, place, and media context`;

  return prompt;
}

/**
 * Orchestrator: Unified entry point for AI services with confidence guard.
 * Circuit breaker: Rejects low-confidence speech inputs before processing.
 * Enhanced with voice sanitization.
 */
export async function getAIResponse(
  prompt: string,
  confidenceScore?: number,
  context?: any,
  lat?: number,
  lng?: number
): Promise<AIResponse> {
  // Strict Circuit Breaker - Kill "Nonsense" Reports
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

    // Build system prompt
    const systemPrompt = buildSystemPrompt(context);

    // Call the hybrid LLM service
    const rawResponse = await fetchLLMResponse(sanitizedPrompt, systemPrompt, lat, lng);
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
