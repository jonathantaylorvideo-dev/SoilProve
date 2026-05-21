// Debug script to find the correct OpenRouter model slug
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config();

const API_KEY = process.env.VITE_OPENROUTER_API_KEY;

// Model slugs to try in order
const MODEL_SLUGS = [
  // Try Claude variants first
  "anthropic/claude-3.5-sonnet",
  "anthropic/claude-3-opus-20240229",
  "anthropic/claude-3-sonnet-20240229",
  // Try GPT models as fallback
  "openai/gpt-4-turbo",
  "openai/gpt-4",
  "openai/gpt-3.5-turbo",
  // Try other popular models
  "meta-llama/llama-3-70b-instruct",
  "google/gemini-pro"
];

async function testModelSlug(modelSlug: string): Promise<{ success: boolean; status: number; message: string }> {
  console.log(`\n🔍 Testing model slug: ${modelSlug}`);
  
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: modelSlug,
        messages: [
          {
            role: "user",
            content: "Say 'test' only"
          }
        ],
        max_tokens: 10
      }),
    });

    const status = response.status;
    const responseText = await response.text();
    
    if (response.ok) {
      console.log(`✅ SUCCESS! Status: ${status}`);
      console.log(`Response preview: ${responseText.substring(0, 200)}...`);
      return { success: true, status, message: responseText };
    } else {
      console.log(`❌ FAILED! Status: ${status}`);
      console.log(`Error response: ${responseText}`);
      return { success: false, status, message: responseText };
    }
  } catch (error) {
    console.log(`❌ EXCEPTION: ${error}`);
    return { success: false, status: 0, message: String(error) };
  }
}

async function findWorkingModel() {
  console.log("🚀 Starting OpenRouter Model Slug Debug");
  console.log(`API Key present: ${API_KEY ? 'YES' : 'NO'}`);
  console.log(`API Key length: ${API_KEY?.length || 0}`);
  
  if (!API_KEY) {
    console.error("❌ VITE_OPENROUTER_API_KEY not found in environment!");
    process.exit(1);
  }

  for (let i = 0; i < MODEL_SLUGS.length; i++) {
    const result = await testModelSlug(MODEL_SLUGS[i]);
    
    if (result.success) {
      console.log("\n" + "=".repeat(60));
      console.log(`🎉 WORKING MODEL SLUG FOUND: ${MODEL_SLUGS[i]}`);
      console.log("=".repeat(60));
      process.exit(0);
    }
    
    // Check for specific error types
    if (result.status === 401) {
      console.log("\n⚠️  401 UNAUTHORIZED - API key may be incorrect or restricted");
      console.log("Please verify your VITE_OPENROUTER_API_KEY");
      process.exit(1);
    }
    
    // Wait a bit between attempts to avoid rate limiting
    if (i < MODEL_SLUGS.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  console.log("\n" + "=".repeat(60));
  console.log("❌ NO WORKING MODEL SLUG FOUND after 5 attempts");
  console.log("=".repeat(60));
  process.exit(1);
}

findWorkingModel();
