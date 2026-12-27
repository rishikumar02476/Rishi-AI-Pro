import { GoogleGenAI } from "@google/genai";

import env from "../config/env.js";

import systemPrompt from "../config/systemPrompt.js";

let ai = null;

// ====================================
// CREATE AI ERROR
// ====================================

function createAIError(message, statusCode) {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
}

// ====================================
// INITIALIZE GEMINI CLIENT
// ====================================

function getGeminiClient() {
  if (!env.GEMINI_API_KEY) {
    throw createAIError(
      "Gemini API key is missing",
      503
    );
  }

  if (!env.GEMINI_MODEL) {
    throw createAIError(
      "Gemini model is missing",
      503
    );
  }

  if (!ai) {
    ai = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY,
    });
  }

  return ai;
}

// ====================================
// FORMAT CONVERSATION HISTORY
// ====================================

function formatHistory(history = []) {
  return history.map((item) => ({
    role:
      item.role === "assistant"
        ? "model"
        : "user",

    parts: [
      {
        text: item.content,
      },
    ],
  }));
}

// ====================================
// HANDLE GEMINI ERRORS
// ====================================

function handleGeminiError(error) {
  const status = Number(
    error.status || error.statusCode
  );

  console.error(
    "Gemini error:",
    status || error.name
  );

  if (status === 429) {
    return createAIError(
      "AI usage limit reached. Please try again later.",
      429
    );
  }

  if (status === 403 || status === 401) {
    return createAIError(
      "AI service configuration error.",
      503
    );
  }

  if (status === 404) {
    return createAIError(
      "Selected AI model is unavailable.",
      503
    );
  }

  if (status === 503) {
    return createAIError(
      "AI service is temporarily busy.",
      503
    );
  }

  if (
    status === 504 ||
    error.name === "TimeoutError" ||
    error.name === "AbortError"
  ) {
    return createAIError(
      "AI response timed out. Please retry.",
      504
    );
  }

  return createAIError(
    "Unable to generate AI response.",
    502
  );
}

// ====================================
// REAL-TIME AI STREAMING
// ====================================

export const generateAIResponse = async ({
  message,
  history = [],
  onChunk,
  signal,
}) => {
  const client = getGeminiClient();

  const contents = [
    ...formatHistory(history),

    {
      role: "user",

      parts: [
        {
          text: message,
        },
      ],
    },
  ];

  let fullResponse = "";

  let usage = {};

  let finishReason = null;

  let blockReason = null;

  try {
    const stream =
      await client.models.generateContentStream({
        model: env.GEMINI_MODEL,

        contents,

        config: {
          systemInstruction: systemPrompt,

          maxOutputTokens: 4096,

          abortSignal: signal,

          httpOptions: {
            timeout: 90000,
          },
        },
      });

    // RECEIVE REAL GEMINI CHUNKS

    for await (const chunk of stream) {
      if (signal?.aborted) {
        throw signal.reason;
      }

      const text = chunk.text || "";

      if (text) {
        fullResponse += text;

        if (onChunk) {
          await onChunk(text);
        }
      }

      if (chunk.usageMetadata) {
        usage = chunk.usageMetadata;
      }

      if (chunk.candidates?.[0]?.finishReason) {
        finishReason =
          chunk.candidates[0].finishReason;
      }

      if (chunk.promptFeedback?.blockReason) {
        blockReason =
          chunk.promptFeedback.blockReason;
      }
    }

  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }

    throw handleGeminiError(error);
  }

  // RESPONSE VALIDATION

  if (
    blockReason ||
    finishReason === "SAFETY" ||
    finishReason === "PROHIBITED_CONTENT"
  ) {
    throw createAIError(
      "Unable to answer this request. Please rephrase it.",
      422
    );
  }

  if (!fullResponse.trim()) {
    throw createAIError(
      "AI returned an empty response.",
      502
    );
  }

  if (
    finishReason !== "STOP" &&
    finishReason !== "MAX_TOKENS"
  ) {
    throw createAIError(
      "AI response was interrupted. Please retry.",
      502
    );
  }

  return {
    content: fullResponse,

    model: env.GEMINI_MODEL,

    finishReason,

    truncated: finishReason === "MAX_TOKENS",

    tokens: {
      input: usage.promptTokenCount || 0,

      output: usage.candidatesTokenCount || 0,

      total: usage.totalTokenCount || 0,
    },
  };
};