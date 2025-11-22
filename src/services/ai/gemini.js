import { GoogleGenerativeAI } from "@google/generative-ai";
import * as FileSystem from "expo-file-system";
import Constants from 'expo-constants';

// Get API key from expo constants
const API_KEY = Constants.expoConfig?.extra?.geminiApiKey;

const genAI = new GoogleGenerativeAI(API_KEY);

export const analyzeSpeech = async (audioUri) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    console.log("📂 Reading audio file from:", audioUri);

    // Use the new File API to read as base64
    const file = new FileSystem.File(audioUri);
    const base64Audio = await file.base64();

    console.log("✓ Audio converted to base64, length:", base64Audio.length);

    const prompt = `
      You are a strict but helpful Public Speaking Coach. 
      Listen to this audio recording of a speech or presentation.
      
      Analyze it and return ONLY a valid JSON object with this exact structure (no markdown formatting):
      {
        "transcription": "The full text of what was said",
        "wpm": 120,
        "fillerCount": 5,
        "confidenceScore": 7, 
        "feedback": ["Specific tip 1", "Specific tip 2", "Specific tip 3"]
      }
      
      Guidelines:
      - wpm: Words per minute (calculate based on word count and audio duration)
      - fillerCount: Count filler words like "um", "uh", "like", "you know"
      - confidenceScore: Rate 1-10 based on clarity, pace, and vocal confidence
      - feedback: Provide 3-5 actionable tips for improvement
      
      Return ONLY the JSON object, no other text.
    `;

    console.log("🤖 Sending to Gemini...");

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: "audio/mp4", // Use appropriate mime type
          data: base64Audio,
        },
      },
    ]);

    const response = await result.response;
    let text = response.text();

    console.log("📝 Raw Gemini response:", text);

    // CLEANUP: Remove Markdown code blocks if Gemini adds them
    text = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(text);
    console.log("✓ Successfully parsed response");

    return parsed;
  } catch (error) {
    console.error("❌ Gemini Error:", error);

    // Provide more helpful error message
    if (error.message?.includes("API key")) {
      throw new Error(
        "Invalid Gemini API key. Please check your configuration."
      );
    } else if (error.message?.includes("JSON")) {
      throw new Error(
        "Failed to parse Gemini response. The AI returned invalid data."
      );
    } else if (error.message?.includes("file")) {
      throw new Error("Could not read audio file. Recording may be corrupted.");
    }

    throw error;
  }
};
