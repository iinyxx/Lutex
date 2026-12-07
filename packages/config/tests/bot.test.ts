import { describe, expect, it } from "bun:test";
import { parseBotEnvironment } from "../src/bot";

const baseEnvironment = {
    BOT_MONGO_URL: "mongodb://127.0.0.1/lutex-bot",
    BOT_TOKEN: "bot-token-placeholder",
    BOT_ID: "bot-id-placeholder",
};

describe("parseBotEnvironment", () => {
    it("uses one bot identity and disables sharding by default", () => {
        expect(parseBotEnvironment(baseEnvironment)).toMatchObject({
            mode: "development",
            containerized: false,
            mongoUrl: baseEnvironment.BOT_MONGO_URL,
            token: baseEnvironment.BOT_TOKEN,
            clientId: baseEnvironment.BOT_ID,
            shardingEnabled: false,
        });
    });

    it("separates container networking from production mode", () => {
        expect(
            parseBotEnvironment({
                ...baseEnvironment,
                BOT_CONTAINERIZED: "true",
            }),
        ).toMatchObject({
            mode: "development",
            containerized: true,
        });
    });

    it("defaults MongoDB to localhost or the Compose service based on runtime", () => {
        const { BOT_MONGO_URL: _mongoUrl, ...withoutMongoUrl } =
            baseEnvironment;
        expect(parseBotEnvironment(withoutMongoUrl).mongoUrl).toBe(
            "mongodb://localhost:27017/lutex?retryWrites=false",
        );
        expect(
            parseBotEnvironment({
                ...withoutMongoUrl,
                BOT_CONTAINERIZED: "true",
            }).mongoUrl,
        ).toBe("mongodb://mongodb:27017/lutex?retryWrites=false");
    });

    it("requires Mongo authentication in production and enables sharding explicitly", () => {
        const productionEnvironment = {
            ...baseEnvironment,
            BOT_MODE: "production",
            BOT_MONGO_USER: "mongo-user-placeholder",
            BOT_MONGO_PASSWORD: "mongo-password-placeholder",
            BOT_SHARDING_ENABLED: "true",
        };
        expect(parseBotEnvironment(productionEnvironment)).toMatchObject({
            mode: "production",
            mongoUser: productionEnvironment.BOT_MONGO_USER,
            mongoPassword: productionEnvironment.BOT_MONGO_PASSWORD,
            shardingEnabled: true,
        });
        expect(() =>
            parseBotEnvironment({ ...baseEnvironment, BOT_MODE: "production" }),
        ).toThrow("mongoUser: required when mode is production");
    });

    it("does not include secret values in validation errors", () => {
        const secret = "never-print-this-bot-secret";
        let errorMessage = "";

        try {
            parseBotEnvironment({
                ...baseEnvironment,
                BOT_TOKEN: secret,
                BOT_SHARDING_ENABLED: "sometimes",
            });
        } catch (error) {
            errorMessage =
                error instanceof Error ? error.message : String(error);
        }

        expect(errorMessage).toContain("Invalid bot configuration");
        expect(errorMessage).not.toContain(secret);
    });
});
