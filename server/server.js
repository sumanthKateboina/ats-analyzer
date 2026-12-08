import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import { getGeminiApiKey } from "./utils/aiAnalyzer.js";

dotenv.config({ path: new URL("./.env", import.meta.url) });

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "replace_with_a_strong_random_secret") {
  console.warn("Warning: JWT_SECRET is not configured with a strong secret in server/.env.");
}

if (!getGeminiApiKey()) {
  console.warn("Warning: GEMINI_API_KEY is missing or still set to a placeholder in server/.env.");
}

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/resume", resumeRoutes);

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ats_analyzer", {
    serverSelectionTimeoutMS: 5000,
  })
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection failed:", err.message));

app.get("/health", (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting"
  };
  res.json({
    status: "ok",
    database: states[dbStatus] || "unknown"
  });
});

app.use((err, req, res, next) => {
  if (err?.name === "MulterError") {
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    return res.status(err.status || 400).json({ error: err.message || "Request failed" });
  }
  next();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
