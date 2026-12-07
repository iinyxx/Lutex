import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), "../../.env") });
import MongoStore from "connect-mongo";
import type { Options } from "express-rate-limit";
import { parseApiEnvironment } from "@lutex/config/api";

const environment = parseApiEnvironment(process.env);
const isProduction = environment.mode === "production";
const isContainerized = environment.containerized;
const removeTrailingSlashes = (url: string) => url.replace(/\/+$/, "");
const website = removeTrailingSlashes(
    process.env.API_DASHBOARD_URL ??
        process.env.NEXT_PUBLIC_SITE_URL ??
        "http://localhost:3000",
);
const websiteOrigin = new URL(website).origin;

export const api = removeTrailingSlashes(
    process.env.API_PUBLIC_URL ??
        process.env.NEXT_PUBLIC_API_URL ??
        "http://localhost:2025",
);

const allowedDomains = [websiteOrigin];
const supportServerUrl =
    process.env.SUPPORT_SERVER_URL ?? "https://discord.gg/yawXm42XEX";

export const sessionStore = MongoStore.create({
    mongoUrl: environment.mongoUrl,
    mongoOptions: {
        auth:
            environment.mongoUser && environment.mongoPassword
                ? {
                      username: environment.mongoUser,
                      password: environment.mongoPassword,
                  }
                : undefined,
    },
    stringify: false,
    ttl: 10 * 24 * 60 * 60,
    autoRemove: "native",
});

const config = {
    mode: environment.mode,
    containerized: isContainerized,
    allowedDomains,
    port: environment.port,
    requestsSizeLimits: "300kb",
    requestsURLSizeLimits: "30kb",
    cacheAge: "1d",
    mongo: environment.mongoUrl,
    mongoPass: environment.mongoPassword,
    mongoUser: environment.mongoUser,
    website,
    bot: {
        token: environment.botToken,
    },
    bots: {
        normal: environment.botId,
    },
    cors: {
        origin: websiteOrigin,
        methods: ["GET", "POST", "DELETE", "PATCH"],
        allowedHeaders: ["Content-Type", "Authorization", "Signature"],
        credentials: true,
    },
    rateLimit: {
        windowMs: 30 * 1000,
        max: 100,
        message: "Too many requests, please try again after 15 minutes",
    } satisfies Partial<Options>,
    oauth2: {
        redirect_uri: `${api}/auth/callback`,
        client_id: environment.botId,
        secret: environment.oauthClientSecret,
        scopes: ["identify", "email", "guilds"],
        login_redirect: `${website}/`,
    },
    session: {
        secret: environment.sessionSecret,
        name: "lutex.session",
        cookie: {
            maxAge: 10 * 24 * 60 * 60 * 1000,
            expires: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
            httpOnly: true,
            sameSite: "lax" as const,
            domain: process.env.API_SESSION_COOKIE_DOMAIN || undefined,
            secure: new URL(api).protocol === "https:",
        },
        store: sessionStore,
        resave: true,
        saveUninitialized: false,
    },
    discord: {
        support: supportServerUrl,
    },
    redis: {
        port: 6379,
        host: isContainerized || isProduction ? "redis-server" : "localhost",
        guildsCache: {
            structure: "guilds:{id}",
            expires: 86400,
        },
        discordGuildCache: {
            structure: "guild:{id}",
            expires: 180,
        },
        guildChannelsCache: {
            structure: "channels:{id}",
            expires: 180,
        },
    },
    authentications: {
        api_server: environment.apiServerAuthorization,
    },
};

export { config };
export default config;
