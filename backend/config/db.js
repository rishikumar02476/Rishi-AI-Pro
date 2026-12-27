import mongoose from "mongoose";

import env from "./env.js";

const connectDB = async () => {
  if (!env.MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is missing in .env file"
    );
  }

  const connection = await mongoose.connect(
    env.MONGODB_URI,
    {
      dbName: "rishi_ai_pro",

      serverSelectionTimeoutMS: 10000,

      socketTimeoutMS: 45000,

      maxPoolSize: 10,

      minPoolSize: 0,
    }
  );

  console.log("");

  console.log("========================================");

  console.log("        MONGODB ATLAS CONNECTED");

  console.log("========================================");

  console.log(
    `Database Name    : ${connection.connection.name}`
  );

  console.log("Database Status  : Connected");

  console.log("Database Provider: MongoDB Atlas");

  console.log("========================================");

  console.log("");

  return connection;
};

// DATABASE CONNECTION EVENTS

mongoose.connection.on("error", (error) => {
  console.error(
    "MongoDB connection error:",
    error.name
  );
});

mongoose.connection.on("disconnected", () => {
  console.log("MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
  console.log("MongoDB reconnected successfully");
});

// CLOSE DATABASE CONNECTION

export const disconnectDB = async () => {
  await mongoose.disconnect();

  console.log("Database connection closed");
};

export default connectDB;