import { once } from "node:events";

import Chat from "../models/Chat.js";

import {
  generateAIResponse,
} from "../services/geminiService.js";

import asyncHandler from "../utils/asyncHandler.js";

import env from "../config/env.js";

// ====================================
// AUTOMATIC CHAT TITLE
// ====================================

function generateChatTitle(message) {
  const cleanMessage = message
    .replace(/\s+/g, " ")
    .trim();

  return cleanMessage.length <= 50
    ? cleanMessage
    : cleanMessage.slice(0, 50) + "...";
}

// ====================================
// PREPARE CONVERSATION HISTORY
// ====================================

function prepareHistory(messages) {
  const pairs = [];

  let totalCharacters = 0;

  for (
    let i = messages.length - 1;
    i >= 1;
    i -= 2
  ) {
    const assistant = messages[i];

    const user = messages[i - 1];

    if (
      assistant.role !== "assistant" ||
      user.role !== "user"
    ) {
      continue;
    }

    const length =
      user.content.length +
      assistant.content.length;

    if (
      pairs.length >= 10 ||
      totalCharacters + length > 30000
    ) {
      break;
    }

    pairs.unshift([
      {
        role: "user",

        content: user.content,
      },

      {
        role: "assistant",

        content: assistant.content,
      },
    ]);

    totalCharacters += length;
  }

  return pairs.flat();
}

// ====================================
// SIDEBAR CHAT SUMMARY
// ====================================

function chatSummary(chat) {
  return {
    _id: chat._id,

    title: chat.title,

    lastMessage: chat.lastMessage,

    isPinned: chat.isPinned,

    isArchived: chat.isArchived,

    createdAt: chat.createdAt,

    updatedAt: chat.updatedAt,

    revision: chat.__v,
  };
}

// ====================================
// SEND MESSAGE AND STREAM RESPONSE
// ====================================

export const sendMessage = asyncHandler(
  async (req, res) => {
    const {
      message,
      chatId,
      regenerate,
      revision,
    } = req.body;

    const userId = req.user._id;

    const streaming = req.body.stream === true;

    let chat;

    // FIND EXISTING CONVERSATION

    if (chatId) {
      chat = await Chat.findOne({
        _id: chatId,

        user: userId,

        isArchived: false,
      });

      if (!chat) {
        return res.status(404).json({
          success: false,

          message: "Conversation not found",
        });
      }

      if (chat.__v !== revision) {
        return res.status(409).json({
          success: false,

          message:
            "Conversation changed. Reopen it and retry.",
        });
      }

    } else {
      chat = new Chat({
        user: userId,

        title: generateChatTitle(message),

        messages: [],
      });
    }

    // CHAT SIZE LIMIT

    if (
      !regenerate &&
      chat.messages.length >= 200
    ) {
      return res.status(409).json({
        success: false,

        message:
          "Conversation limit reached. Start a new chat.",
      });
    }

    let previousMessages = chat.messages;

    // REGENERATE VALIDATION

    if (regenerate) {
      const lastMessage =
        chat.messages[chat.messages.length - 1];

      const previousUser =
        chat.messages[chat.messages.length - 2];

      if (
        lastMessage?.role !== "assistant" ||
        previousUser?.role !== "user" ||
        previousUser.content !== message
      ) {
        return res.status(400).json({
          success: false,

          message:
            "Unable to regenerate this response.",
        });
      }

      previousMessages =
        chat.messages.slice(0, -2);
    }

    const history = prepareHistory(
      previousMessages
    );

    const startTime = Date.now();

    const controller = new AbortController();

    // DETECT CLIENT DISCONNECTION

    function handleDisconnect() {
      if (!res.writableEnded) {
        controller.abort();
      }
    }

    res.on("close", handleDisconnect);

    if (res.destroyed) {
      controller.abort();
      return;
    }

    // SEND STREAM EVENTS

    async function sendEvent(event) {
      if (
        controller.signal.aborted ||
        res.destroyed ||
        res.writableEnded
      ) {
        return;
      }

      const canContinue = res.write(
        JSON.stringify(event) + "\n"
      );

      if (!canContinue) {
        await once(
          res,
          "drain",
          {
            signal: controller.signal,
          }
        );
      }
    }

    try {
      // STREAM RESPONSE HEADERS

      if (streaming) {
        res.status(200);

        res.setHeader(
          "Content-Type",
          "application/x-ndjson; charset=utf-8"
        );

        res.setHeader(
          "Cache-Control",
          "no-cache, no-store, no-transform"
        );

        res.setHeader(
          "X-Accel-Buffering",
          "no"
        );

        res.flushHeaders();

        await sendEvent({
          type: "start",

          model: env.GEMINI_MODEL,
        });
      }

      // GENERATE REAL GEMINI RESPONSE

      const result = await generateAIResponse({
        message,

        history,

        signal: controller.signal,

        onChunk: streaming
          ? async (text) => {
              await sendEvent({
                type: "chunk",

                text,
              });
            }
          : undefined,
      });

      // DO NOT SAVE CANCELLED RESPONSES

      if (controller.signal.aborted) {
        return;
      }

      const responseTime =
        Date.now() - startTime;

      const userMessage = {
        role: "user",

        content: message,

        createdAt: new Date(startTime),
      };

      const aiMessage = {
        role: "assistant",

        content: result.content,

        model: result.model,

        tokens: result.tokens,

        responseTime,

        truncated: result.truncated,

        createdAt: new Date(),
      };

      // SAVE CONVERSATION

      if (regenerate) {
        chat.messages.pop();

        chat.messages.push(aiMessage);

      } else {
        chat.messages.push(userMessage);

        chat.messages.push(aiMessage);
      }

      chat.lastMessage =
        result.content.slice(0, 150);

      await chat.save();

      const data = {
        chat: chatSummary(chat),

        userMessage:
          chat.messages[chat.messages.length - 2],

        reply:
          chat.messages[chat.messages.length - 1],

        model: result.model,

        tokens: result.tokens,

        responseTime,

        truncated: result.truncated,
      };

      // DEVELOPMENT LOGS

      if (env.NODE_ENV === "development") {
        console.log("");

        console.log(
          "===================================="
        );

        console.log(
          "RISHI AI - RESPONSE COMPLETED"
        );

        console.log(
          "Streaming     :", streaming
        );

        console.log(
          "Model         :", result.model
        );

        console.log(
          "Total Tokens  :", result.tokens.total
        );

        console.log(
          "Response Time :", responseTime, "ms"
        );

        console.log(
          "Messages      :", chat.messages.length
        );

        console.log(
          "===================================="
        );
      }

      // STREAM COMPLETION

      if (streaming) {
        await sendEvent({
          type: "done",

          success: true,

          data,
        });

        return res.end();
      }

      // NORMAL JSON RESPONSE

      return res.status(chatId ? 200 : 201).json({
        success: true,

        message: "Conversation saved successfully",

        data,
      });

    } catch (error) {
      if (
        controller.signal.aborted ||
        res.destroyed
      ) {
        return;
      }

      const status =
        error.name === "VersionError"
          ? 409
          : error.statusCode || 500;

      const safeMessage =
        status === 409
          ? "Conversation changed. Reopen it and retry."
          : error.statusCode
          ? error.message
          : "Unable to complete or save the response.";

      console.error(
        "Chat error:",
        error.name,
        status
      );

      if (res.headersSent) {
        res.end(
          JSON.stringify({
            type: "error",

            status,

            message: safeMessage,
          }) + "\n"
        );

        return;
      }

      return res.status(status).json({
        success: false,

        message: safeMessage,
      });

    } finally {
      res.off("close", handleDisconnect);
    }
  }
);

// ====================================
// GET ALL CHAT HISTORY
// ====================================

export const getAllChats = asyncHandler(
  async (req, res) => {
    const chats = await Chat.find({
      user: req.user._id,

      isArchived: false,
    })
      .select(
        "title lastMessage isPinned isArchived createdAt updatedAt __v"
      )
      .sort({
        isPinned: -1,

        updatedAt: -1,
      })
      .lean();

    res.status(200).json({
      success: true,

      count: chats.length,

      chats: chats.map(chatSummary),
    });
  }
);

// ====================================
// GET SINGLE CONVERSATION
// ====================================

export const getSingleChat = asyncHandler(
  async (req, res) => {
    const chat = await Chat.findOne({
      _id: req.params.chatId,

      user: req.user._id,

      isArchived: false,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,

        message: "Conversation not found",
      });
    }

    res.status(200).json({
      success: true,

      chat: {
        ...chatSummary(chat),

        messages: chat.messages,
      },
    });
  }
);

// ====================================
// AI CONFIGURATION STATUS
// ====================================

export const getChatStatus = asyncHandler(
  async (req, res) => {
    res.status(200).json({
      success: true,

      application: env.APP_NAME,

      provider: "Google Gemini",

      model: env.GEMINI_MODEL,

      configured: Boolean(
        env.GEMINI_API_KEY &&
        env.GEMINI_MODEL
      ),

      features: {
        conversationContext: true,

        databaseChatHistory: true,

        codingAssistant: true,

        multilingual: true,

        markdown: true,

        streaming: true,

        regenerate: true,

        chatManagement: true,
      },

      limits: {
        maxMessagesPerChat: 200,

        maxHistoryMessages: 20,

        maxMessageLength: 10000,

        maxContextCharacters: 30000,

        maxOutputTokens: 4096,
      },
    });
  }
);