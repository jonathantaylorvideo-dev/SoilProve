export async function fetchOpenRouter(prompt: string): Promise<string> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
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

  const data = await response.json();
  return data.choices[0].message.content;
}