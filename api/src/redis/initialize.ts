import config from "@config";
import Redis, { Redis as RedisClient } from "ioredis";

const REDIS_HOST = config.redis.host;
const REDIS_PORT = config.redis.port;

export function createRedisClient(): RedisClient {
  console.log("Connecting to Redis at:", REDIS_HOST, "on port:", REDIS_PORT);

  const client = new Redis({
    host: REDIS_HOST,
    port: REDIS_PORT,
  });

  return client;
}
