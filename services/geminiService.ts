
import { GoogleGenAI, Type } from "@google/genai";
import { StyleAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    userProfile: {
      type: Type.OBJECT,
      properties: {
        faceShape: { type: Type.STRING, description: "The detected face shape (e.g., Oval, Square, Heart, Diamond)." },
        skinTone: { type: Type.STRING, description: "Description of the user's skin tone (e.g., Fair, Deep, Olive)." },
        undertone: { type: Type.STRING, description: "Detected skin undertone (Cool, Warm, Neutral)." },
        hairTexture: { type: Type.STRING, description: "Detected hair type (e.g., Curly, Wavy, Straight, Coily)." },
        bodyFrame: { type: Type.STRING, description: "Analysis of frame and proportions (e.g., Broad, Slim, Balanced)." },
        notableFeatures: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "List of key facial or physical features observed."
        }
      },
      required: ["faceShape", "skinTone", "undertone", "hairTexture", "bodyFrame", "notableFeatures"]
    },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          occasion: { type: Type.STRING, description: "The specific occasion (e.g., Casual Outing, Interview)." },
          dress: {
            type: Type.OBJECT,
            properties: {
              colors: { type: Type.STRING },
              styles: { type: Type.STRING },
              fit: { type: Type.STRING },
              fabric: { type: Type.STRING }
            },
            required: ["colors", "styles", "fit", "fabric"]
          },
          hairstyle: {
            type: Type.OBJECT,
            properties: {
              length: { type: Type.STRING },
              cut: { type: Type.STRING },
              styling: { type: Type.STRING }
            },
            required: ["length", "cut", "styling"]
          },
          rationale: { type: Type.STRING, description: "Deep explanation based on physical traits and color theory." },
          accessories: { type: Type.ARRAY, items: { type: Type.STRING } },
          groomingTips: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["occasion", "dress", "hairstyle", "rationale", "accessories", "groomingTips"]
      }
    }
  },
  required: ["userProfile", "recommendations"]
};

export async function analyzeStyle(imageBase64: string): Promise<StyleAnalysis> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze this photo of a person. Act as a world-class luxury fashion consultant and hair stylist.
    Perform a precise anatomical and color analysis focusing on:
    - Face shape, skin tone, and undertone.
    - Hair texture and current length.
    - Body proportions and frame.
    
    Provide comprehensive, personalized styling recommendations for:
    1. Casual Outings
    2. Office / Professional wear
    3. College / Daily wear
    4. Weddings & Traditional events (Ensure cultural adaptivity)
    5. Parties & Festivals
    6. Formal Black-Tie Events
    7. High-Stakes Job Interviews

    Guidelines:
    - Gender-inclusive: Be respectful and use inclusive language.
    - Culturally adaptive: Include both Western and Traditional options where appropriate.
    - Style Theory: Use color theory (seasonal palettes) and geometric styling (balancing face shapes).
    - Confidence Focused: Frame all advice positively to enhance natural beauty.

    The response MUST be strictly valid JSON format.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: [
      {
        parts: [
          { text: prompt },
          { inlineData: { mimeType: "image/jpeg", data: imageBase64 } }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as StyleAnalysis;
}

export async function visualizeLook(originalBase64: string, recommendation: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: originalBase64,
            mimeType: 'image/jpeg',
          },
        },
        {
          text: `Transform the person in this image to showcase a complete "Total Look" ensemble.
          Recommendation: ${recommendation}
          
          CORE VISUAL REQUIREMENTS:
          1. FULL VISIBILITY: The output must be a wide enough portrait to show the FACE, the ENTIRE HAIRSTYLE, and the OUTFIT (DRESS/CLOTHING) together in one frame.
          2. UNTOUCHED FACE: The person's facial features, eyes, nose, lips, and identity must remain EXACTLY as they appear in the original photo. Only the hair around the face and the body clothing should change.
          3. COMPLETE HAIRSTYLE: Render the recommended hairstyle fully—it should look natural and flow perfectly with the face.
          4. FULL OUTFIT DISPLAY: Show the recommended dress or ensemble clearly. The framing should be a "Half-Body" or "Three-Quarter" shot to ensure the outfit's fit and style are visible.
          5. PROFESSIONAL AESTHETIC: The final image should look like a high-end fashion magazine portrait with realistic lighting and texture.`,
        },
      ],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Failed to generate visual preview");
}
