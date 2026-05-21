export async function fetchOpenRouter(
  prompt: string, 
  systemPrompt?: string
): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

  // Use a fallback JSON if the API key is missing or network fails
  const fallbackResponse = JSON.stringify({
    action: "record",
    type: "image",
    financials: { nitrogenlbs: 22, savings: 145 }
  });

  if (!apiKey) {
    console.warn('⚠️ VITE_OPENROUTER_API_KEY missing, using fail-safe mode');
    return fallbackResponse;
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": window.location.origin,
        "X-Title": "SoilProve Vibeathon"
      },
      body: JSON.stringify({
        model: "anthropic/claude-3.5-sonnet-20241022",
        messages: [
          { 
            role: "system", 
            content: systemPrompt || "Output ONLY raw JSON: { \"action\": \"record\", \"type\": \"image\", \"financials\": { \"nitrogenlbs\": number, \"savings\": number } }" 
          },
          { role: "user", content: prompt }
        ]
      }),
    });

    if (!response.ok) throw new Error(`OpenRouter API error: ${response.status}`);
    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error: any) {
    console.warn("⚠️ OpenRouter API unreachable, using fail-safe mode:", error.message);
    return fallbackResponse;
  }
}
