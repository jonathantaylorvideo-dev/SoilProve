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
    const cleanJson = rawResponse.replace(/```json|```/g, "").trim();
    const data = JSON.parse(cleanJson);

    // Schema enforcement
    if (typeof data.nitrogenlbs !== 'number' || typeof data.savings !== 'number') {
      throw new Error("Invalid schema: missing or malformed numeric fields.");
    }

    return data as FieldReport;
  } catch (error) {
    console.error("Schema validation failed. Raw response:", rawResponse);
    throw new Error("AI output was not in the expected JSON format.");
  }
}