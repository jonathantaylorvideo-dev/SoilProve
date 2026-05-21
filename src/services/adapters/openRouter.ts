export async function fetchOpenRouter(prompt: string, customSystemPrompt?: string): Promise<string> {
  // Validate API key exists
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
  
  if (!apiKey) {
    throw new Error("VITE_OPENROUTER_API_KEY is not configured. Please add it to your .env file.");
  }

  // Use custom system prompt if provided, otherwise use default
  const systemPrompt = customSystemPrompt || `You are a strict data-only API for agricultural field analysis. You must return ONLY a raw JSON object matching this exact schema:

{
  "nitrogenlbs": number,
  "confidence": string,
  "peerData": string,
  "historicalData": string,
  "savings": number,
  "rationale": string (explain the "why" behind the recommendations),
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
- Every response MUST include the geoPayload with time, place, and media context`;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: prompt
        }
      ]
    }),
  });

  // Check for HTTP errors
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  
  // Validate response structure
  if (!data.choices || !data.choices[0] || !data.choices[0].message) {
    throw new Error("Invalid response structure from OpenRouter API");
  }

  return data.choices[0].message.content;
}
