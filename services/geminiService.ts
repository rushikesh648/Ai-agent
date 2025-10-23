import { GoogleGenAI } from "@google/genai";

// Assume process.env.API_KEY is available in the environment
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you'd want to handle this more gracefully,
  // but for this context, we'll throw an error.
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateCode = async (prompt: string, language: string): Promise<string> => {
  const model = 'gemini-2.5-flash';
  
  const fullPrompt = `
    You are an expert code generation AI.
    Your task is to generate a high-quality, functional, and well-formatted code snippet based on the user's request.
    
    Language: ${language}
    Request: "${prompt}"

    Constraints:
    - ONLY output the raw code for the requested language.
    - Do NOT include any explanations, comments, or introductory sentences outside of the code's own syntax for comments.
    - Do NOT wrap the code in markdown fences (e.g., \`\`\`${language} ... \`\`\`).
    - The code should be complete and ready to run where applicable.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: fullPrompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating code:", error);
    // Re-throw the error so the UI layer can handle it appropriately.
    throw error;
  }
};
