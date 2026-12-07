import express, {
  Application,
  NextFunction,
  Request,
  Response,
} from "express";
import http from "http";
import compression from "compression";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import cors from "cors";
import config from "@config";
import session from "express-session";
import { guildUpdateServer } from "./rpc/api";
import meRouter from "@routes/@me/me";
import authRouter from "@routes/auth/auth";
import guildRouter from "@routes/guild/server.router";
import { closeGuildUpdateStreams } from "./sse/guildUpdates";

const app: Application = express();
const server = http.createServer(app);
const PORT = config.port;

// ======================
// Security Middlewares
// ======================

app.set("trust proxy", "loopback, linklocal, uniquelocal");
app.use(helmet());
app.use(cors(config.cors));
app.use(compression());
app.use(express.json({ limit: config.requestsSizeLimits }));
app.use(
  express.urlencoded({ limit: config.requestsURLSizeLimits, extended: true })
);

// ======================
// Rate Limiting
// ======================
const limiter = rateLimit({
  ...config.rateLimit,
});

app.use(limiter);

// ======================
// Session Configuration
// ======================
app.use(
  session({
    ...config.session,
  })
);

// ======================
// Routes
// ======================

app.get("/health/live", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

app.get("/login", (_req, res) => {
  res.redirect(
    `https://discord.com/api/oauth2/authorize` +
      `?client_id=${config.oauth2.client_id}` +
      `&redirect_uri=${encodeURIComponent(config.oauth2.redirect_uri)}` +
      `&response_type=code&scope=${encodeURIComponent(
        config.oauth2.scopes.join(" ")
      )}`
  );
});

app.post("/logout", (req: Request, res: Response) => {
  if (req.session) {
    req.session.destroy((err: Error) => {
      if (err) return res.status(500).send("Failed to destroy session.");
      res.clearCookie(config.session.name);
      return res.status(200).send("Logged out successfully");
    });
  } else {
    res.status(400).send("No active session");
  }
});

// ======================
// Database Connections
// ======================
mongoose
  .connect(config.mongo, {
    user: config.mongoUser,
    pass: config.mongoPass,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ======================
// Additional Routes
// ======================
app.use("/@me", meRouter);
app.use("/auth", authRouter);
app.use("/guild", guildRouter);
// ======================
// Error Handling
// ======================
app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next();
  console.error("Error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});

// ======================
// Server Initialization
// ======================
const rpcBindHost = config.containerized ? "0.0.0.0" : "127.0.0.1";
await guildUpdateServer.listen(`${rpcBindHost}:50052`);
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

export async function shutdownApi(): Promise<void> {
  await guildUpdateServer.close();
  closeGuildUpdateStreams();

  if (server.listening) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }

  await mongoose.disconnect();
}

export { app, server };
