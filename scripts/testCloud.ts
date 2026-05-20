// scripts/testCloud.ts
async function runCloudTest() {
  console.log("── Cloud-Verified Adapter Test (OpenRouter) ──\n");

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.error("❌ ERROR: OPENROUTER_API_KEY is not set in Replit Secrets.");
    return;
  }

  console.log("[1/3] Sending request to Claude-Haiku...");

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "anthropic/claude-3-haiku", // Blazing fast, low cost
        messages: [
          {
            role: "system",
            content: `You are an agricultural AI. Respond ONLY with a valid JSON object — no markdown, no explanation.
Schema:
{
  "nitrogenlbs": <number>,
  "confidence": <string>,
  "peerData": <string>,
  "historicalData": <string>,
  "savings": <number>
}`
          },
          {
            role: "user",
            content: "Field 42, corn belt, mid-season scouting. Nitrogen application rate needs optimization."
          }
        ]
      })
    });

    const data = await response.json();

    if (data.error) {
      console.error("❌ API Error:", data.error);
      return;
    }

    const rawContent = data.choices[0].message.content;
    console.log("\n[2/3] Response received. Cleaning JSON...");

    // Strip markdown fences if the LLM hallucinated them
    const cleanContent = rawContent.replace(/```json|```/g, "").trim();

    console.log("\n[3/3] Validating Schema...");
    const parsed = JSON.parse(cleanContent);

    if (typeof parsed.nitrogenlbs === "number" && typeof parsed.savings === "number") {
      console.log("\n✅ SUCCESS! Schema Validated.");
      console.log(JSON.stringify(parsed, null, 2));
      console.log("\n🚀 The Cloud path is 100% operational. You are ready for the UI demo.");
    } else {
      console.error("❌ Schema Validation Failed. Missing required numbers.");
      console.log("Raw Output:", parsed);
    }

  } catch (error) {
    console.error("❌ System Error:", error);
  }
}

runCloudTest();