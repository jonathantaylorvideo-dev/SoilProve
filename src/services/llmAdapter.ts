import { fetchOpenRouter } from './adapters/openRouter';
import { validateFieldReport, FieldReport } from './schemaValidator';

/**
 * Orchestrator: Unified entry point for AI services.
 * Currently routed to OpenRouter (cloud). To restore the local/cloud toggle,
 * re-add fetchOllama and the VITE_USE_LOCAL env check.
 */
export async function getAIResponse(prompt: string): Promise<FieldReport> {
  console.log('Orchestrator: Routing to Cloud-Verified Path...');

  try {
    const rawResponse = await fetchOpenRouter(prompt);
    return validateFieldReport(rawResponse);
  } catch (error) {
    console.error('LLM Adapter Orchestration Error:', error);
    throw error;
  }
}