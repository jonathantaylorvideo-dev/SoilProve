import { fetchOpenRouter } from './adapters/openRouter';
import { fetchOllama } from './adapters/ollama';
import { validateFieldReport, FieldReport } from './schemaValidator';

/**
 * Orchestrator: Unified entry point for AI services.
 * Toggles between Local (Ollama) and Cloud (OpenRouter) providers.
 */
export async function getAIResponse(prompt: string): Promise<FieldReport> {
  // Check the environment variable for provider toggle
  const useLocal = import.meta.env.VITE_USE_LOCAL === 'true';

  try {
    // Select the provider based on the environment toggle
    const rawResponse = useLocal 
      ? await fetchOllama(prompt) 
      : await fetchOpenRouter(prompt);

    // Pass raw output through the validation gatekeeper
    return validateFieldReport(rawResponse);

  } catch (error) {
    // Graceful degradation: Log the failure and return the "safe" default
    // as defined in your schemaValidator.ts
    console.error("LLM Adapter Orchestration Error:", error);
    return validateFieldReport("MALFORMED_JSON_TRIGGER");
  }
}