    import { getAIResponse } from './services/llmAdapter';

    // Existing processFieldReport remains compatible
    async function processFieldReport(req, res) {
      const { audioTranscript } = req.body;

      try {
        // Single entry point replaces complex conditional logic
        const aiAnalysis = await getAIResponse(`Analyze this field telemetry: ${audioTranscript}`);

        res.json({ success: true, analysis: aiAnalysis });
      } catch (err) {
        res.status(500).json({ error: "Orchestration failed" });
      }
    }