import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AnalysisResult } from "../types";

const apiKey = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

/**
 * Analyzes a social media URL using Google Search Grounding to find info.
 */
export const analyzeProfileUrl = async (url: string): Promise<AnalysisResult> => {
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const model = "gemini-2.5-flash";
  const prompt = `
    I have a social media profile link: ${url}.
    Please find out who this person is.
    
    You MUST provide the output in the following exact plain text format:
    CURRENT WORK: [Their specific current job title, role, or company. Be concise. If unknown, say "Unknown"]
    BIO: [A very short, concise bio (maximum 3 sentences) summarizing who they are and their professional background]
    
    Do not add any other introductory text, markdown formatting, or explanations. Just the two fields above.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // Enable search to find the person
      },
    });

    return parseResponse(response);
  } catch (error: any) {
    console.error("Gemini URL Analysis Error:", error);
    throw new Error(error.message || "Failed to analyze URL.");
  }
};

/**
 * Analyzes an uploaded image to identify the person or describe the profile.
 */
export const analyzeProfileImage = async (base64Data: string, mimeType: string): Promise<AnalysisResult> => {
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const model = "gemini-2.5-flash"; // Supports multimodal
  const prompt = `
    Analyze this profile picture. 
    If it is a famous person, identify them and their current role.
    If it is not a famous person, describe their likely profession or professional vibe based on the image cues.

    You MUST provide the output in the following exact plain text format:
    CURRENT WORK: [Their profession, current job, or 'Professional' if specific role is unknown]
    BIO: [A very short, concise bio (maximum 3 sentences) describing them]

    Do not add any other introductory text or markdown formatting.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    return parseResponse(response);
  } catch (error: any) {
    console.error("Gemini Image Analysis Error:", error);
    throw new Error(error.message || "Failed to analyze image.");
  }
};

/**
 * Helper to parse the Gemini response and extract grounding metadata if available.
 */
const parseResponse = (response: GenerateContentResponse): AnalysisResult => {
  const text = response.text || "No information found.";
  
  // Extract sources from grounding metadata if they exist
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  const sources: { title: string; uri: string }[] = [];

  if (groundingChunks) {
    groundingChunks.forEach((chunk: any) => {
      if (chunk.web) {
        sources.push({
          title: chunk.web.title || "Source",
          uri: chunk.web.uri,
        });
      }
    });
  }

  const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

  // Parse structured text
  let currentWork = "Information Not Available";
  let bio = text;

  // Regex to capture content after specific labels
  const workMatch = text.match(/CURRENT WORK:\s*(.*)/i);
  const bioMatch = text.match(/BIO:\s*([\s\S]*)/i);

  if (workMatch && workMatch[1]) {
    currentWork = workMatch[1].trim();
  }
  
  if (bioMatch && bioMatch[1]) {
    bio = bioMatch[1].trim();
  } else if (workMatch) {
    // If we found work but regex failed for BIO (e.g. format slightly off), 
    // try to separate by removing the work part or just fallback to text if ambiguous.
    // Ideally, the model follows instructions.
  }

  return {
    currentWork: currentWork,
    bio: bio,
    sources: uniqueSources.length > 0 ? uniqueSources : undefined,
  };
};