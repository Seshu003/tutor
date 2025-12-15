import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    qualityScore: {
      type: Type.NUMBER,
      description: "A score from 0 to 100 rating the overall code quality."
    },
    summary: {
      type: Type.STRING,
      description: "A brief executive summary of the code's purpose and state."
    },
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          line: { type: Type.NUMBER, description: "The line number where the issue occurs." },
          message: { type: Type.STRING, description: "Description of the issue or bug." },
          severity: { type: Type.STRING, enum: ["critical", "warning", "info"], description: "Severity level." },
          suggestion: { type: Type.STRING, description: "How to fix this specific issue." }
        },
        required: ["line", "message", "severity"]
      }
    },
    bestPractices: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "General best practice tips relevant to this code."
    }
  },
  required: ["qualityScore", "summary", "issues"]
};

export const analyzeCode = async (code: string, language: string): Promise<AnalysisResult> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please set process.env.API_KEY");
  }

  try {
    const prompt = `
      You are an expert AI Programming Tutor and Static Analysis Tool.
      Analyze the following ${language} code for bugs, syntax errors, logical flaws, and code style violations.
      Provide a strict assessment similar to ESLint or SonarQube but with a tutor's perspective.
      
      Code to analyze:
      \`\`\`${language}
      ${code}
      \`\`\`
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are a harsh but fair code reviewer. Focus on correctness, performance, and readability. Ensure line numbers match the provided code snippet.",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
