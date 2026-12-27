// Single-origin production server for the built app and the Express API.
import express from "express";
import helmet from "helmet";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

process.env.NODE_ENV = "production";
process.env.CLIENT_URL = process.env.RENDER_EXTERNAL_URL || process.env.CLIENT_URL || "http://localhost:10000";
process.env.JWT_SECRET ||= randomBytes(48).toString("hex");

const dir = fileURLToPath(new URL("../frontend/dist/", import.meta.url));
const web = express();
web.disable("x-powered-by");
web.use(helmet({contentSecurityPolicy: {directives: {
  "font-src": ["'self'", "https://fonts.gstatic.com", "data:"],
  "upgrade-insecure-requests": null
}}}));
const ready = ["MONGODB_URI", "GEMINI_API_KEY", "GEMINI_MODEL"]
  .every(key => process.env[key]?.trim());
let disconnect;
if (ready) {
  const { default: api } = await import("./app.js");
  const db = await import("./config/db.js");
  api.set("trust proxy", 1);
  await db.default();
  disconnect = db.disconnectDB;
  web.use((req,res,next) => /^\/api(?:\/|$)/.test(req.path) ? api(req,res) : next());
} else {
  web.use("/api", (req,res) => res.status(503).json({
    success: false, message: "Live chat is not configured yet."
  }));
}
const html = readFileSync(dir + "index.html", "utf8");
const page = ready ? html : html.replace("<head>", '<head><meta name="app-preview" content="true">');
web.get("/healthz", (req,res) => res.json({mode: ready ? "app" : "preview"}));
web.get(["/", "/index.html"], (req,res) => res.set("Cache-Control","no-store").type("html").send(page));
web.use(express.static(dir, {index:false}));
const server = web.listen(process.env.PORT || 10000, "0.0.0.0");
process.once("SIGTERM", () => {
  server.close(async () => { await disconnect?.(); process.exit(0); });
  setTimeout(() => process.exit(1), 10000).unref();
});
