import express from "express";

import mongoose from "mongoose";

import env from "../config/env.js";

const router = express.Router();

router.get("/", (req, res) => {
  const databaseStates = {
    0: "Disconnected",
    1: "Connected",
    2: "Connecting",
    3: "Disconnecting",
  };

  res.status(200).json({
    success: true,

    application: env.APP_NAME,

    message: "Rishi AI backend is running",

    version: "1.0.0",

    server: {
      status: "Online",

      uptime: Math.floor(process.uptime()),

      timestamp: new Date().toISOString(),
    },

    database: {
      status:
        databaseStates[
          mongoose.connection.readyState
        ] || "Unknown",
    },

    ai: {
      provider: "Google Gemini",

      status: env.GEMINI_API_KEY
        ? "Key configured"
        : "Not configured",
    },
  });
});

export default router;