/**
 * Clean Room Isolation Test for Gemini API
 * To run: node test-gemini.js
 * Required: npm install @google/generative-ai
 */
const { GoogleGenerativeAI } = require("@google/generative-ai");

// REPLACE THIS with your actual API key for the test
const API_KEY = "YOUR_API_KEY_HERE";
const genAI = new GoogleGenerativeAI(API_KEY);

async function run() {
  console.log("🚀 Starting Isolation Test...");
  const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });
  const result = await model.generateContent("Say hello and confirm you are online.");
  console.log("✅ Response from Gemini:");
  console.log(result.response.text());
}
run().catch((err) => console.error("❌ Test Failed:", err.message));