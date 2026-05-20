import { getAIResponse } from './llmAdapter';

async function runTest() {
  console.log("🚀 Starting Telemetry Integration Test...");

  const mockTranscript = "Scouting field 42. Nitrogen levels look okay but we need to optimize for the next phase. What's the recommended input?";

  try {
    const report = await getAIResponse(mockTranscript);

    console.log("✅ AI Orchestration Success!");
    console.table(report);
  } catch (error) {
    console.error("❌ Orchestration Failed:", error);
  }
}

runTest();