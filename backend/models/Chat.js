import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,

      enum: ["user", "assistant"],

      required: true,
    },

    content: {
      type: String,

      required: true,

      maxlength: 50000,
    },

    model: {
      type: String,

      default: "",
    },

    tokens: {
      input: {
        type: Number,
        default: 0,
      },

      output: {
        type: Number,
        default: 0,
      },

      total: {
        type: Number,
        default: 0,
      },
    },

    responseTime: {
      type: Number,

      default: 0,
    },

    truncated: {
      type: Boolean,

      default: false,
    },

    createdAt: {
      type: Date,

      default: Date.now,
    },
  }
);

const chatSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      required: true,

      index: true,
    },

    title: {
      type: String,

      required: true,

      trim: true,

      maxlength: 100,
    },

    messages: {
      type: [messageSchema],

      default: [],
    },

    lastMessage: {
      type: String,

      default: "",
    },

    isPinned: {
      type: Boolean,

      default: false,
    },

    isArchived: {
      type: Boolean,

      default: false,
    },
  },

  {
    timestamps: true,

    optimisticConcurrency: true,
  }
);

// FAST USER-WISE HISTORY FETCHING

chatSchema.index({
  user: 1,
  isArchived: 1,
  updatedAt: -1,
});

const Chat = mongoose.model(
  "Chat",
  chatSchema
);

export default Chat;