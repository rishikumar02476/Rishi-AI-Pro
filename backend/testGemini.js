import { GoogleGenAI } from "@google/genai";

import env from "./config/env.js";

async function testGemini() {
  try {
    console.log("");

    console.log("====================================");

    console.log("      RISHI AI - GEMINI TEST");

    console.log("====================================");

    if (!env.GEMINI_API_KEY) {
      console.log("Gemini API Key is missing");
      process.exitCode = 1;
      return;
    }

    if (!env.GEMINI_MODEL) {
      console.log("Gemini Model is missing");
      process.exitCode = 1;
      return;
    }

    console.log("API Key      : Configured");

    console.log(
      "Model        :", env.GEMINI_MODEL
    );

    console.log("Connecting to Gemini...");

    const ai = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY,
    });

    const response =
      await ai.models.generateContent({
        model: env.GEMINI_MODEL,

        contents:
          "Explain Docker in two simple sentences for a beginner.",

        config: {
          maxOutputTokens: 512,
        },
      });

    if (!response.text?.trim()) {
      throw new Error("EMPTY_RESPONSE");
    }

    console.log("");

    console.log("Gemini API Connected Successfully");

    console.log("");

    console.log("AI Response:");

    console.log(response.text);

    console.log("");

    console.log(
      "Input Tokens:",
      response.usageMetadata?.promptTokenCount
    );

    console.log(
      "Output Tokens:",
      response.usageMetadata?.candidatesTokenCount
    );

    console.log(
      "Total Tokens:",
      response.usageMetadata?.totalTokenCount
    );

    console.log("");

    console.log("====================================");

    console.log("      GEMINI TEST COMPLETED");

    console.log("====================================");

  } catch (error) {
    console.log("");

    console.log("Gemini API Test Failed");

    console.log("Error Status:", error.status);

    if (error.status === 400) {
      console.log(
        "Check API Key and request configuration"
      );

    } else if (error.status === 403) {
      console.log(
        "Check API permissions and free-tier verification"
      );

    } else if (error.status === 404) {
      console.log(
        "Model unavailable. Check model name."
      );

    } else if (error.status === 429) {
      console.log(
        "Rate limit or free quota exceeded"
      );

    } else if (error.status === 503) {
      console.log(
        "Gemini service temporarily unavailable"
      );

    } else if (error.message === "EMPTY_RESPONSE") {
      console.log(
        "Gemini returned no text response"
      );

    } else {
      console.log(
        "Check internet connection and configuration"
      );

      console.log("Error Type:", error.name);
    }

    process.exitCode = 1;
  }
}

testGemini();