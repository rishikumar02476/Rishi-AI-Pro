import app from "./app.js";

import env from "./config/env.js";

import connectDB, {
  disconnectDB,
} from "./config/db.js";

const PORT = env.PORT;

let server;

let shuttingDown = false;

// START APPLICATION

const startServer = async () => {
  try {
    console.log("");

    console.log("Starting Rishi AI Pro...");

    console.log("Connecting to MongoDB Atlas...");

    // CONNECT DATABASE

    await connectDB();

    // START EXPRESS SERVER

    server = app.listen(PORT, () => {
      console.log("");

      console.log(
        "========================================"
      );

      console.log(
        "        RISHI AI PRO - BACKEND"
      );

      console.log(
        "========================================"
      );

      console.log("Server Status    : Running");

      console.log(
        `Environment      : ${env.NODE_ENV}`
      );

      console.log(`Port             : ${PORT}`);

      console.log(
        `Server URL       : http://localhost:${PORT}`
      );

      console.log(
        `Health API       : http://localhost:${PORT}/api/health`
      );

      console.log(
        `Frontend URL     : ${env.CLIENT_URL}`
      );

      console.log("Database         : Connected");

      console.log("Database Name    : rishi_ai_pro");

      console.log(
        `Gemini API       : ${
          env.GEMINI_API_KEY
            ? "Key configured"
            : "Setup pending"
        }`
      );

      console.log(
        "========================================"
      );

      console.log("");
    });

    server.on("error", async (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `Port ${PORT} is already in use`
        );
      } else {
        console.error(
          "Server error:",
          error.name
        );
      }

      await disconnectDB();

      process.exit(1);
    });

  } catch (error) {
    console.error("");

    console.error(
      "MongoDB connection failed"
    );

    console.error(
      "Error type:",
      error.name
    );

    if (!env.MONGODB_URI) {
      console.error(
        "MONGODB_URI is missing in .env"
      );
    }

    if (error.code === 18 || error.code === 8000) {
      console.error(
        "Check database username, password and permissions."
      );
    }

    if (
      error.name === "MongooseServerSelectionError"
    ) {
      console.error(
        "Check Atlas IP access, internet and cluster status."
      );
    }

    if (error.name === "MongoParseError") {
      console.error(
        "Check MongoDB connection string format."
      );
    }

    console.error(
      "Error code:",
      error.code || "Not available"
    );

    process.exit(1);
  }
};

// GRACEFUL SHUTDOWN

async function shutdown(signal) {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log(
    `\n${signal} received. Closing server...`
  );

  const timeout = setTimeout(() => {
    console.error("Shutdown timeout");

    process.exit(1);
  }, 10000);

  timeout.unref();

  try {
    if (server) {
      await new Promise((resolve) => {
        server.close(resolve);
      });
    }

    await disconnectDB();

    console.log(
      "Server closed successfully"
    );

    process.exit(0);

  } catch {
    console.error("Error during shutdown");

    process.exit(1);
  }
}

process.once("SIGINT", () => {
  shutdown("SIGINT");
});

process.once("SIGTERM", () => {
  shutdown("SIGTERM");
});

// START SERVER

startServer();