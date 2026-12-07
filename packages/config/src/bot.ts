import { z } from "zod";
import { parseEnvironment } from "./environment";

const optionalNonEmptyString = z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).optional(),
);

const botEnvironmentSchema = z
    .object({
        mode: z.enum(["development", "test", "production"]),
        containerized: z
            .enum(["true", "false"])
            .default("false")
            .transform((value) => value === "true"),
        mongoUrl: z.string().min(1),
        mongoUser: optionalNonEmptyString,
        mongoPassword: optionalNonEmptyString,
        token: z.string().min(1),
        clientId: z.string().min(1),
        shardingEnabled: z
            .enum(["true", "false"])
            .default("false")
            .transform((value) => value === "true"),
    })
    .superRefine((environment, context) => {
        if (environment.mode === "production") {
            if (!environment.mongoUser) {
                context.addIssue({
                    code: "custom",
                    path: ["mongoUser"],
                    message: "required when mode is production",
                });
            }
            if (!environment.mongoPassword) {
                context.addIssue({
                    code: "custom",
                    path: ["mongoPassword"],
                    message: "required when mode is production",
                });
            }
        }
    });

export type BotEnvironment = z.infer<typeof botEnvironmentSchema>;

type EnvironmentSource = Record<string, string | undefined>;

export function parseBotEnvironment(source: EnvironmentSource): BotEnvironment {
    const requestedMode = source.BOT_MODE;
    const legacyMode =
        source.NODE_ENV === "production"
            ? "production"
            : source.NODE_ENV === "test"
              ? "test"
              : "development";
    const mode = requestedMode ?? legacyMode;

    return parseEnvironment("bot", botEnvironmentSchema, {
        mode,
        containerized: source.BOT_CONTAINERIZED,
        mongoUrl:
            source.BOT_MONGO_URL ??
            (source.BOT_CONTAINERIZED === "true"
                ? "mongodb://mongodb:27017/lutex?retryWrites=false"
                : "mongodb://localhost:27017/lutex?retryWrites=false"),
        mongoUser: source.BOT_MONGO_USER,
        mongoPassword: source.BOT_MONGO_PASSWORD,
        token: source.BOT_TOKEN,
        clientId: source.BOT_ID,
        shardingEnabled: source.BOT_SHARDING_ENABLED,
    });
}
