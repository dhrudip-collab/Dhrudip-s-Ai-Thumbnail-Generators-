import { GoogleGenAI } from "@google/genai";

// Assume process.env.API_KEY is available in the environment
if (!process.env.API_KEY) {
  // This is a client-side check. The actual environment variable is handled externally.
  console.warn("API_KEY environment variable not set. API calls will fail.");
}

export const generateThumbnail = async (prompt: string): Promise<string | null> => {
  if (!process.env.API_KEY) {
    throw new Error("API key is not configured.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '16:9',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      return base64ImageBytes;
    }
    return null;
  } catch (error) {
    console.error("Error generating image with Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Gemini API Error: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating the image.");
  }
};

export const generateDetailedPrompt = async (simplePrompt: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API key is not configured.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const instruction = `You are an expert prompt engineer for a text-to-image AI model. Your task is to take a user's simple idea and expand it into a detailed, descriptive, and professional prompt that will generate a high-quality, visually stunning thumbnail image. The prompt should be rich in detail, describing the scene, lighting, colors, style, and composition. Focus on keywords that image models understand well, such as "cinematic lighting," "ultra-realistic," "8k," "vibrant colors," etc. Do not add any preamble, introduction, or explanation like "Here is the detailed prompt:". Only return the generated prompt text itself.

User's idea: "${simplePrompt}"`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: instruction,
    });

    const text = response.text.trim();
    if (!text) {
        throw new Error("The API returned an empty prompt.");
    }
    
    return text;

  } catch (error) {
    console.error("Error generating detailed prompt with Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Gemini API Error: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating the detailed prompt.");
  }
};
