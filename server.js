import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import http from "http";
import path from "path";
import connectDB  from "./config/db.js";
import conversations from "./routes/conversations.js";
import messages from "./routes/messages.js";
import { initIO } from "./sockets/io.js";

const app = express();
app.use(cors({ origin: (process.env.CORS_ORIGINS || "").split(","), credentials: true }));
app.use(morgan("dev"));
app.use(express.json());

const server = http.createServer(app);
const io = initIO(server);
app.use((req, _res, next) => { req.io = io; next(); });

app.use("/api/conversations", conversations);
app.use("/api/messages", messages);

// Serve uploaded files securely
app.use("/uploads/chat", express.static("uploads/chat"));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ msg: err.message || "Server error" });
});

app.get("/", (_req, res) => {
  res.send("💬 Chat-Service is running");
});

connectDB();
server.listen(process.env.PORT, () => console.log(`💬 Chat-Service running on port ${process.env.PORT}`));
