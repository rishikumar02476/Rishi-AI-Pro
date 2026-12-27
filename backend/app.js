import express from "express";

import cors from "cors";

import helmet from "helmet";

import cookieParser from "cookie-parser";

import morgan from "morgan";

import env from "./config/env.js";

import healthRoutes from "./routes/healthRoutes.js";

import authRoutes from "./routes/authRoutes.js";

import chatRoutes from "./routes/chatRoutes.js";

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

import {
  apiLimiter,
} from "./middleware/rateLimiter.js";

const app = express();

// ====================================
// JWT CONFIGURATION
// ====================================

if (
  !env.JWT_SECRET ||
  env.JWT_SECRET.length < 32
) {
  throw new Error(
    "JWT_SECRET is missing or too short"
  );
}

// ====================================
// SECURITY
// ====================================

app.disable("x-powered-by");

app.use(helmet());

// ====================================
// CORS
// ====================================

const allowedOrigins = env.CLIENT_URL
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ====================================
// BROWSER ORIGIN CHECK
// ====================================

app.use("/api", (req, res, next) => {
  const origin = req.get("origin");

  const writeMethods = [
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
  ];

  if (
    writeMethods.includes(req.method) &&
    origin &&
    !allowedOrigins.includes(origin)
  ) {
    return res.status(403).json({
      success: false,

      message: "Request origin is not allowed",
    });
  }

  next();
});

// ====================================
// BODY PARSING
// ====================================

app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,

    limit: "1mb",
  })
);

// ====================================
// COOKIE PARSER
// ====================================

app.use(cookieParser());

// ====================================
// REQUEST LOGGING
// ====================================

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ====================================
// RATE LIMIT
// ====================================

app.use("/api", apiLimiter);

// ====================================
// ROOT API
// ====================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,

    application: "Rishi AI Pro",

    version: "1.0.0",

    status: "Running",

    message: "Welcome to Rishi AI Pro API",

    services: {
      authentication: "Configured",

      database: "MongoDB Atlas",

      aiProvider: "Google Gemini",

      aiConfigured: Boolean(
        env.GEMINI_API_KEY &&
        env.GEMINI_MODEL
      ),
    },

    endpoints: {
      health: "/api/health",

      register: "/api/auth/register",

      login: "/api/auth/login",

      logout: "/api/auth/logout",

      profile: "/api/auth/profile",

      currentUser: "/api/auth/me",

      chat: "/api/chat",

      chatStatus: "/api/chat/status",
    },
  });
});

// ====================================
// HEALTH ROUTES
// ====================================

app.use("/api/health", healthRoutes);

// ====================================
// AUTHENTICATION ROUTES
// ====================================

app.use("/api/auth", authRoutes);

// ====================================
// AI CHAT ROUTES
// ====================================

app.use("/api/chat", chatRoutes);

// ====================================
// ERROR HANDLING
// ====================================

app.use(notFound);

app.use(errorHandler);

export default app;