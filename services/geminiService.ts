
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, SafetyStatus } from "../types";

export const analyzeBabyFood = async (base64Image: string, lang: 'en' | 'ar'): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = lang === 'ar' 
    ? "قم بتحليل ملصق طعام الأطفال هذا. حدد ما إذا كان آمناً للرضع والأطفال الصغار بناءً على المكونات (سكر، مواد حافظة، أصباغ). قدم النتيجة بتنسيق JSON حصرياً."
    : "Analyze this baby food label. Determine if it is safe for infants/toddlers based on ingredients (sugar, preservatives, dyes). Provide result in JSON format only.";

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          { text: prompt },
          { inlineData: { data: base64Image, mimeType: "image/jpeg" } }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productName: { type: Type.STRING },
          status: { 
            type: Type.STRING,
            description: "Must be 'safe', 'caution', or 'unsafe'" 
          },
          reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          harmfulComponents: { type: Type.ARRAY, items: { type: Type.STRING } },
          alternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
          ageSuitability: { type: Type.STRING },
          allergenAlerts: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["productName", "status", "reasons", "alternatives"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text);
    return result as AnalysisResult;
  } catch (e) {
    throw new Error("Failed to parse analysis result");
  }
};
