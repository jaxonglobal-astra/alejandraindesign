
import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedProductData } from '../src/types';

const getApiKey = () => (import.meta as any).env.VITE_GEMINI_API_KEY || (import.meta as any).env.API_KEY;

export const analyzeJewelryImage = async (base64Image: string): Promise<GeneratedProductData> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API Key not found. Please set VITE_GEMINI_API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    You are the Chief Curator and Creative Director for 'AlejandraInDesign', an ultra-luxury boutique specializing in handcrafted, organic jewelry.
    Analyze the provided image of a jewelry piece.
    
    1. **Curator Role**: Identify materials and write a high-fashion description.
    2. **Social Media Manager Role**: Write an engaging, moody Instagram caption using emojis that fits the brand aesthetic (minimalist, organic, luxury). Generate relevant hashtags.
    3. **Stylist Role**: Provide a specific one-sentence tip on how to style this piece (e.g., "Pair with a black velvet boatneck...").
    
    Return ONLY raw JSON. Do not use Markdown formatting.
    Structure:
    {
      "title": "Evocative Title",
      "description": "2-3 sentence catalog description.",
      "priceEstimate": 0 (number),
      "materials": ["Material 1", "Material 2"],
      "category": "Necklaces/Earrings/Bracelets/Rings",
      "socialCaption": "The Instagram caption text...",
      "hashtags": ["#tag1", "#tag2"],
      "stylingTip": "One sentence styling advice."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            priceEstimate: { type: Type.NUMBER },
            materials: { type: Type.ARRAY, items: { type: Type.STRING } },
            category: { type: Type.STRING },
            socialCaption: { type: Type.STRING },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            stylingTip: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

    return JSON.parse(cleanText) as GeneratedProductData;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const remixJewelryImage = async (base64Image: string, prompt: string): Promise<string> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash', // Using 1.5-flash for general multimodal tasks
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: `Edit this jewelry image: ${prompt}. Maintain the photorealistic style. Keep the background clean.`,
          },
        ],
      },
    });

    // Check for inlineData in the response parts
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Gemini Remix Error:", error);
    throw error;
  }
};
