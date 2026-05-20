export async function fetchOpenRouter(prompt: string): Promise<string> {
  // Validate API key exists
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
  
  if (!apiKey) {
    throw new Error("VITE_OPENROUTER_API_KEY is not configured. Please add it to your .env file.");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "anthropic/claude-3-5-sonnet",
      messages: [
        {
          role: "system",
          content: "You are a strict data-only API. You must return ONLY a raw JSON object matching the requested schema. No conversational filler, no markdown formatting (like ```json), and no introductory text."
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
