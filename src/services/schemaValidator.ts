export interface FieldReport {
  nitrogenlbs: number;
  confidence: string;
  peerData: string;
  historicalData: string;
  savings: number;
}

export function validateFieldReport(rawResponse: string): FieldReport {
  try {
    // Clean potential markdown formatting often returned by LLMs
    const cleanJson = rawResponse
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .trim();

    // Try to extract JSON if there's surrounding text
    const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON object found in response");
    }

    const data = JSON.parse(jsonMatch[0]);

    // Validate all required fields exist
    const requiredFields = ['nitrogenlbs', 'confidence', 'peerData', 'historicalData', 'savings'];
    for (const field of requiredFields) {
      if (!(field in data)) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Type validation for numeric fields
    if (typeof data.nitrogenlbs !== 'number' || typeof data.savings !== 'number') {
      throw new Error("Invalid schema: nitrogenlbs and savings must be numbers.");
    }

    // Type validation for string fields
    if (typeof data.confidence !== 'string' || typeof data.peerData !== 'string' || typeof data.historicalData !== 'string') {
      throw new Error("Invalid schema: confidence, peerData, and historicalData must be strings.");
    }

    // Range validation (business logic)
    if (data.nitrogenlbs < 0 || data.savings < 0) {
      throw new Error("Invalid values: nitrogenlbs and savings cannot be negative.");
    }

    // Return validated object (explicit construction for type safety)
    return {
      nitrogenlbs: data.nitrogenlbs,
      confidence: data.confidence,
      peerData: data.peerData,
      historicalData: data.historicalData,
      savings: data.savings
    };
  } catch (error) {
    console.error("Schema validation failed. Raw response:", rawResponse);
    if (error instanceof SyntaxError) {
      throw new Error("AI output was not valid JSON.");
    }
    throw error;
  }
}
