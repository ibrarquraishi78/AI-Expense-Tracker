import { GoogleGenerativeAI } from "@google/generative-ai";

// 🔥 .env file se secure tareeqe se API key fetch karna
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY; 
const genAI = new GoogleGenerativeAI(API_KEY);

export const parseExpenseWithGemini = async (userMessage) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const prompt = `
      You are an expert expense parser. Extract expense details from this text: "${userMessage}"
      Return ONLY a raw JSON object with these exact keys: 
      - "amount" (number)
      - "category" (string: guess the best fit like Food, Travel, Shopping, Bills)
      - "description" (short string summarising the expense)
      Return ONLY valid JSON. No markdown, no extra text.
    `;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("No JSON object found in model response:", rawText);
      return null;
    }

    const parsed = JSON.parse(jsonMatch[0]);

    if (
      typeof parsed.amount !== "number" ||
      typeof parsed.category !== "string" ||
      typeof parsed.description !== "string"
    ) {
      console.error("Parsed JSON missing expected fields:", parsed);
      return null;
    }

    return parsed;

  } catch (error) {
    console.error("AI Parsing Error Exact Reason:", error);
    return null;
  }
};