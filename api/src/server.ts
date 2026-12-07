import { createRedisClient } from "@redis/initialize";
import Redis from "ioredis";

export let redisClient: Redis;

redisClient = createRedisClient();
redisClient.on("connect", () => console.log("Connected to Redis"));
redisClient.on("error", (err) => console.error("Redis Client Error:", err));

redisClient.connect().catch(() => undefined);

let closeApiServices = async () => {};
let shuttingDown = false;

async function shutdown(): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;

  const shutdownTimeout = setTimeout(() => {
    redisClient.disconnect();
    process.exit(1);
  }, 15_000);

  let exitCode = 0;
  try {
    await closeApiServices();
  } catch {
    exitCode = 1;
  }
  try {
    await redisClient.quit();
  } catch {
    redisClient.disconnect();
    exitCode = 1;
  }

  clearTimeout(shutdownTimeout);
  process.exit(exitCode);
}

process.once("SIGTERM", () => void shutdown());
process.once("SIGINT", () => void shutdown());

(async () => {
  const api = await import("@app");
  closeApiServices = api.shutdownApi;
})().catch(() => process.exit(1));
