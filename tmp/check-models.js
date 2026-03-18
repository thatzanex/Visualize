import { GoogleGenerativeAI } from '@google/generative-ai';

async function listModels() {
  const apiKey = process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    console.error("VITE_GEMINI_API_KEY not found in environment.");
    return;
  }
  
  const genAI = new GoogleGenerativeAI(apiKey);
  try {
    // Note: The SDK might not have a direct listModels but we can try to find how it's done
    // or just try common names.
    const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash", "gemini-2.0-flash-exp", "gemini-1.5-flash-latest", "gemini-flash-latest"];
    
    for (const modelName of models) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        // Try a tiny request
        await model.generateContent("test");
        console.log(`SUCCESS: ${modelName} is available.`);
      } catch (e) {
        console.log(`FAILED: ${modelName} - ${e.message}`);
      }
    }
  } catch (error) {
    console.error("Error listing models:", error);
  }
}

listModels();
