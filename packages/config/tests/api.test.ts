import { describe, expect, it } from "bun:test";
import { parseApiEnvironment } from "../src/api";

const baseEnvironment = {
    API_MONGO_URL: "mongodb://127.0.0.1/lutex",
    API_SESSION_SECRET: "session-secret-placeholder",
    API_OAUTH_CLIENT_SECRET: "oauth-secret-placeholder",
    API_SERVER_AUTHORIZATION: "api-server-auth-placeholder",
    BOT_ID: "bot-id-placeholder",
    BOT_TOKEN: "bot-token-placeholder",
};

describe("parseApiEnvironment", () => {
    it("uses the one bot identity and defaults to the local API port", () => {
        expect(parseApiEnvironment(baseEnvironment)).toMatchObject({
            mode: "development",
            containerized: false,
            port: 2025,
            mongoUrl: baseEnvironment.API_MONGO_URL,
            botId: baseEnvironment.BOT_ID,
            botToken: baseEnvironment.BOT_TOKEN,
        });
    });

    it("uses container service addresses without switching local public URLs to production", () => {
        expect(
            parseApiEnvironment({
                ...baseEnvironment,
                API_CONTAINERIZED: "true",
            }),
        ).toMatchObject({
            mode: "development",
            containerized: true,
        });
    });

    it("defaults MongoDB to localhost for local development", () => {
        const { API_MONGO_URL: _mongoUrl, ...withoutMongoUrl } =
            baseEnvironment;
        expect(parseApiEnvironment(withoutMongoUrl).mongoUrl).toBe(
            "mongodb://localhost:27017/lutex?retryWrites=false",
        );
    });

    it("defaults MongoDB to the Compose service in containers", () => {
        const { API_MONGO_URL: _mongoUrl, ...withoutMongoUrl } =
            baseEnvironment;
        expect(
            parseApiEnvironment({
                ...withoutMongoUrl,
                API_CONTAINERIZED: "true",
            }).mongoUrl,
        ).toBe("mongodb://mongodb:27017/lutex?retryWrites=false");
    });

    it("requires Mongo authentication in production", () => {
        const productionEnvironment = {
            ...baseEnvironment,
            API_MODE: "production",
            API_SESSION_SECRET: "session-secret-placeholder-1234567890",
            API_SERVER_AUTHORIZATION: "api-server-auth-placeholder-1234567890",
            API_MONGO_USER: "mongo-user-placeholder",
            API_MONGO_PASSWORD: "mongo-password-placeholder",
        };

        expect(parseApiEnvironment(productionEnvironment).mode).toBe(
            "production",
        );
        expect(() => {
            const { API_MONGO_USER, API_MONGO_PASSWORD, ...withoutMongoAuth } =
                productionEnvironment;
            return parseApiEnvironment(withoutMongoAuth);
        }).toThrow("mongoUser: required when mode is production");
    });

    it("does not include secret values in validation errors", () => {
        const secret = "never-print-this-api-secret";
        let errorMessage = "";

        try {
            parseApiEnvironment({
                ...baseEnvironment,
                API_SESSION_SECRET: secret,
                API_PORT: "not-a-port",
            });
        } catch (error) {
            errorMessage =
                error instanceof Error ? error.message : String(error);
        }

        expect(errorMessage).toContain("Invalid api configuration");
        expect(errorMessage).not.toContain(secret);
    });
});
