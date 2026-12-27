import mongoose from "mongoose";

export const validateChat = (
  req,
  res,
  next
) => {
  const {
    message,
    chatId,
    regenerate = false,
    revision,
  } = req.body || {};

  if (
    typeof message !== "string" ||
    !message.trim()
  ) {
    return res.status(400).json({
      success: false,

      message: "Message cannot be empty",
    });
  }

  if (message.length > 10000) {
    return res.status(400).json({
      success: false,

      message:
        "Maximum 10,000 characters allowed",
    });
  }

  if (
    chatId !== undefined &&
    chatId !== null &&
    (
      typeof chatId !== "string" ||
      !mongoose.isObjectIdOrHexString(chatId)
    )
  ) {
    return res.status(400).json({
      success: false,

      message: "Invalid chat ID",
    });
  }

  if (typeof regenerate !== "boolean") {
    return res.status(400).json({
      success: false,

      message: "Invalid regenerate option",
    });
  }

  if (regenerate && !chatId) {
    return res.status(400).json({
      success: false,

      message:
        "Chat ID is required to regenerate",
    });
  }

  if (
    chatId &&
    (
      !Number.isInteger(revision) ||
      revision < 0
    )
  ) {
    return res.status(400).json({
      success: false,

      message: "Invalid conversation revision",
    });
  }

  req.body.message = message.trim();

  req.body.regenerate = regenerate;

  next();
};

export const validateChatId = (
  req,
  res,
  next
) => {
  if (
    !mongoose.isObjectIdOrHexString(
      req.params.chatId
    )
  ) {
    return res.status(400).json({
      success: false,

      message: "Invalid conversation ID",
    });
  }

  next();
};