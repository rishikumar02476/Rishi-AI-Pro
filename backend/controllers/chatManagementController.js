import Chat from "../models/Chat.js";

import asyncHandler from "../utils/asyncHandler.js";

// ====================================
// CHAT SUMMARY
// ====================================

function formatChat(chat) {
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
// UPDATE CHAT
// ====================================

async function updateChat(req, res, changes, message) {
  const { revision } = req.body || {};

  if (
    !Number.isInteger(revision) ||
    revision < 0
  ) {
    return res.status(400).json({
      success: false,

      message: "Invalid conversation revision",
    });
  }

  const chat = await Chat.findOneAndUpdate(
    {
      _id: req.params.chatId,

      user: req.user._id,

      __v: revision,
    },

    {
      $set: changes,

      $inc: {
        __v: 1,
      },
    },

    {
      returnDocument: "after",

      runValidators: true,
    }
  ).select(
    "title lastMessage isPinned isArchived createdAt updatedAt __v"
  );

  if (!chat) {
    return res.status(409).json({
      success: false,

      message:
        "Conversation changed or unavailable. Refresh history.",
    });
  }

  res.status(200).json({
    success: true,

    message,

    chat: formatChat(chat),
  });
}

// ====================================
// RENAME CHAT
// ====================================

export const renameChat = asyncHandler(
  async (req, res) => {
    const { title } = req.body || {};

    if (
      typeof title !== "string" ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,

        message: "Chat title is required",
      });
    }

    if (title.trim().length > 100) {
      return res.status(400).json({
        success: false,

        message:
          "Title cannot exceed 100 characters",
      });
    }

    return updateChat(
      req,

      res,

      {
        title: title.trim(),
      },

      "Conversation renamed successfully"
    );
  }
);

// ====================================
// DELETE CHAT
// ====================================

export const deleteChat = asyncHandler(
  async (req, res) => {
    const { revision } = req.body || {};

    if (
      !Number.isInteger(revision) ||
      revision < 0
    ) {
      return res.status(400).json({
        success: false,

        message: "Invalid conversation revision",
      });
    }

    const deletedChat = await Chat.findOneAndDelete({
      _id: req.params.chatId,

      user: req.user._id,

      __v: revision,
    });

    if (!deletedChat) {
      return res.status(409).json({
        success: false,

        message:
          "Conversation changed or unavailable. Refresh history.",
      });
    }

    res.status(200).json({
      success: true,

      message: "Conversation deleted successfully",

      chatId: deletedChat._id,
    });
  }
);

// ====================================
// PIN OR UNPIN CHAT
// ====================================

export const pinChat = asyncHandler(
  async (req, res) => {
    const { isPinned } = req.body || {};

    if (typeof isPinned !== "boolean") {
      return res.status(400).json({
        success: false,

        message: "Invalid pin status",
      });
    }

    return updateChat(
      req,

      res,

      {
        isPinned,
      },

      isPinned
        ? "Conversation pinned"
        : "Conversation unpinned"
    );
  }
);

// ====================================
// ARCHIVE OR RESTORE CHAT
// ====================================

export const archiveChat = asyncHandler(
  async (req, res) => {
    const { isArchived } = req.body || {};

    if (typeof isArchived !== "boolean") {
      return res.status(400).json({
        success: false,

        message: "Invalid archive status",
      });
    }

    return updateChat(
      req,

      res,

      {
        isArchived,

        ...(isArchived && {
          isPinned: false,
        }),
      },

      isArchived
        ? "Conversation archived"
        : "Conversation restored"
    );
  }
);

// ====================================
// GET ARCHIVED CHATS
// ====================================

export const getArchivedChats = asyncHandler(
  async (req, res) => {
    const chats = await Chat.find({
      user: req.user._id,

      isArchived: true,
    })
      .select(
        "title lastMessage isPinned isArchived createdAt updatedAt __v"
      )
      .sort({
        updatedAt: -1,
      })
      .lean();

    res.status(200).json({
      success: true,

      count: chats.length,

      chats: chats.map(formatChat),
    });
  }
);