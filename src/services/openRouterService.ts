/**
 * Hybrid LLM Service: Supports local-first (Ollama) and cloud-fallback (Google Gemini)
 */
export async function fetchLLMResponse(
  prompt: string, 
  systemPrompt?: string,
  lat?: number,
  lng?: number
): Promise<string> {
  const googleApiKey = import.meta.env.VITE_GOOGLE_API_KEY;
  const ollamaUrl = import.meta.env.VITE_OLLAMA_URL || 'http://localhost:11434';
  const useOllama = import.meta.env.VITE_USE_OLLAMA === 'true';
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const fallbackResponse = JSON.stringify({
    id: `OFFLINE-${Date.now()}`,
    nitrogenlbs: 150,
    confidence: "Medium (Fail-safe)",
    peerData: "Using regional historical averages.",
    historicalData: "Historical trend: 140-160 lbs/acre",
    savings: 20,
    rationale: "AI offline. Providing safe default based on regional corn trends.",
    geoPayload: {
      gps: { lat: 38.74, lng: -90.43 },
      timestamp: new Date().toISOString(),
      media: [
        { type: "image", url: "/icons/fallback-image.png" } // Placeholder for offline media
      ],
      gridZone: "15T"
    }
  });

  // 1. Priority 1: Local Ollama (Data Sovereignty)
  if (useOllama) {
    try {
      const response = await fetch(`${ollamaUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3", 
          prompt: `${systemPrompt}\n\nUser Input: ${prompt}`,
          stream: false,
          format: "json"
        }),
      });
      if (response.ok) {
        const data = await response.json();
        return data.response.trim();
      }
    } catch (e) {
      console.warn("⚠️ Ollama unreachable, falling back to cloud...");
    }
  }

  // 2. Priority 2: Unified Backend Proxy (FastAPI)
  // This routes through your local engine to resolve CSP issues and protect API keys.
  if (backendUrl) {
    try {
      const cleanUrl = backendUrl.replace(/\/$/, '');
      console.log(`📡 Attempting connection to local Intelligence Core at: ${cleanUrl}`);
      const response = await fetch(`${cleanUrl}/api/v1/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt, 
          system_prompt: systemPrompt,
          latitude: lat,
          longitude: lng
        }),
      });

      if (response.ok) {
        console.log("✅ Integrated Flow Active: Backend Proxy responded.");
        const data = await response.json();
        return typeof data.response === 'string' ? data.response : JSON.stringify(data.response);
      }
    } catch (e) {
      console.warn("⚠️ Backend proxy unreachable, trying direct cloud fallback...");
    }
  }

  // 3. Priority 3: Direct Google Gemini API
  if (googleApiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${googleApiKey}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: systemPrompt ? {
            parts: [{ text: systemPrompt }]
          } : undefined,
          contents: [{
            parts: [{ text: `AGRONOMIC TASK: Generate a structured technical report based on the following input. IMPORTANT: Do not define terms or provide etymology. Use the specific JSON keys requested in your system instructions. \n\nFIELD INPUT: "${prompt}"` }]
          }],
          generationConfig: {
            response_mime_type: "application/json",
            thinking_config: {
              thinking_level: "medium"
            }
          }
        }),
      });

      if (!response.ok) throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
      
      const data = await response.json();
      if (!data.candidates || data.candidates.length === 0) {
        throw new Error("Gemini returned no valid candidates in the response.");
      }

      const resultText = data.candidates[0].content.parts[0].text;
      if (!resultText) throw new Error("Gemini candidate parts are empty.");
      
      console.log("🧠 Gemini Brain Response Acquired:", resultText.substring(0, 50) + "...");
      return resultText.trim();
    } catch (error: any) {
      console.error("❌ Google Gemini API Error:", error.message);
      console.warn("⚠️ Falling back to safe defaults.");
      return fallbackResponse;
    }
  }

  console.warn("⚠️ No AI providers available. Ensure VITE_GOOGLE_API_KEY is set or Ollama is running.");
  return fallbackResponse;
}

// Alias for backward compatibility with components still calling the old name
export const fetchOpenRouter = fetchLLMResponse;
