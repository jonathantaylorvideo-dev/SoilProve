/**
 * Standalone Ollama adapter test — run with:
 *   npx tsx scripts/testOllama.ts
 *
 * Imports fetchOllama and validateFieldReport directly so no
 * Vite/import.meta.env dependency is involved.
 */

import { fetchOllama } from '../src/services/adapters/ollama.ts';
import { validateFieldReport, FieldReport } from '../src/services/schemaValidator.ts';

const PROMPT = `
You are an agricultural AI. Respond ONLY with a valid JSON object — no markdown, no explanation.
Schema:
{
  "nitrogenlbs": <number>,
  "confidence": <string>,
  "peerData": <string>,
  "historicalData": <string>,
  "savings": <number>
}
Context: Field 42, corn belt, mid-season scouting. Nitrogen application rate needs optimization.
`.trim();

async function run() {
  console.log('── Ollama Adapter Test ──────────────────────────');
  console.log('Endpoint : http://localhost:11434/api/generate');
  console.log('Model    : llama3');
  console.log('Prompt   :\n', PROMPT);
  console.log('─────────────────────────────────────────────────\n');

  // 1. Raw fetch
  let raw: string;
  try {
    console.log('[1/3] Sending request to Ollama...');
    raw = await fetchOllama(PROMPT);
    console.log('[1/3] Raw response received:');
    console.log(raw);
  } catch (err) {
    console.error('\n❌ FETCH FAILED — is Ollama running on port 11434?');
    console.error(err);
    process.exit(1);
  }

  // 2. Response presence check
  console.log('\n[2/3] Checking response presence...');
  if (!raw || raw.trim() === '') {
    console.error('❌ EMPTY RESPONSE — model returned nothing.');
    process.exit(1);
  }
  console.log('✓ Response is non-empty.');

  // 3. Schema validation
  console.log('\n[3/3] Running schema validation...');
  let report: FieldReport;
  try {
    report = validateFieldReport(raw);
  } catch (err) {
    console.error('❌ SCHEMA VALIDATION FAILED');
    console.error('  Cause:', (err as Error).message);
    console.error('  Tip: Make sure the model returns valid JSON with numeric');
    console.error('       "nitrogenlbs" and "savings" fields.');
    process.exit(1);
  }

  console.log('\n✅ ALL CHECKS PASSED\n');
  console.table(report);
}

run();
