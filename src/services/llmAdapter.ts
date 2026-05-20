import { fetchOpenRouter } from './adapters/openRouter';
import { fetchOllama } from './adapters/ollama';
import { validateFieldReport, FieldReport } from './schemaValidator';

/**
 * Orchestrator: Unified entry point for AI services.
 * Toggles between Local (Ollama) and Cloud (OpenRouter) providers.
 */
export async function getAIResponse(prompt: string): Promise<FieldReport> {
  // DEMO MODE: Local Ollama path bypassed — cloud route forced.
  // const useLocal = import.meta.env.VITE_USE_LOCAL === 'true';

  console.log('Orchestrator: Routing to Cloud-Verified Path...');

  try {
    // Forced to OpenRouter for demo — Ollama path commented out.
    // const rawResponse = useLocal
    //   ? await fetchOllama(prompt)
    //   : await fetchOpenRouter(prompt);
    const rawResponse = await fetchOpenRouter(prompt);

    // Pass raw output through the validation gatekeeper
    return validateFieldReport(rawResponse);

  } catch (error) {
    // Graceful degradation: Log the failure and return the "safe" default
    // as defined in your schemaValidator.ts
    console.error("LLM Adapter Orchestration Error:", error);
    return validateFieldReport("MALFORMED_JSON_TRIGGER");
  }
}