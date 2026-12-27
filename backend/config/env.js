import dotenv from "dotenv";

dotenv.config();

const env = {
  PORT: Number(process.env.PORT) || 5000,

  NODE_ENV:
    process.env.NODE_ENV || "development",

  CLIENT_URL:
    process.env.CLIENT_URL ||
    "http://localhost:5173",

  APP_NAME:
    process.env.APP_NAME || "Rishi AI Pro",

  MONGODB_URI:
    process.env.MONGODB_URI || "",

  JWT_SECRET:
    process.env.JWT_SECRET || "",

  JWT_EXPIRES_IN:
    process.env.JWT_EXPIRES_IN || "7d",

  GEMINI_API_KEY:
    process.env.GEMINI_API_KEY || "",

  GEMINI_MODEL:
    process.env.GEMINI_MODEL || "",

  RATE_LIMIT_WINDOW_MS:
    Number(process.env.RATE_LIMIT_WINDOW_MS) ||
    900000,

  RATE_LIMIT_MAX:
    Number(process.env.RATE_LIMIT_MAX) || 300,
};

export default env;