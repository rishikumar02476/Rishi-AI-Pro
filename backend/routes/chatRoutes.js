import express from "express";

import {
  sendMessage,
  getAllChats,
  getSingleChat,
  getChatStatus,
} from "../controllers/chatController.js";

import {
  renameChat,
  deleteChat,
  pinChat,
  archiveChat,
  getArchivedChats,
} from "../controllers/chatManagementController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  chatLimiter,
} from "../middleware/rateLimiter.js";

import {
  validateChat,
  validateChatId,
} from "../validators/chatValidator.js";

const router = express.Router();

// PROTECT ALL ROUTES

router.use(protect);

// ====================================
// GET ROUTES
// ====================================

router.get(
  "/status",
  getChatStatus
);

router.get(
  "/archived",
  getArchivedChats
);

router.get(
  "/",
  getAllChats
);

router.get(
  "/:chatId",
  validateChatId,
  getSingleChat
);

// ====================================
// SEND MESSAGE
// ====================================

router.post(
  "/",
  chatLimiter,
  validateChat,
  sendMessage
);

// ====================================
// RENAME CHAT
// ====================================

router.patch(
  "/:chatId/rename",
  validateChatId,
  renameChat
);

// ====================================
// PIN CHAT
// ====================================

router.patch(
  "/:chatId/pin",
  validateChatId,
  pinChat
);

// ====================================
// ARCHIVE CHAT
// ====================================

router.patch(
  "/:chatId/archive",
  validateChatId,
  archiveChat
);

// ====================================
// DELETE CHAT
// ====================================

router.delete(
  "/:chatId",
  validateChatId,
  deleteChat
);

export default router;