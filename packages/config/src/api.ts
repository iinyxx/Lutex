import { z } from "zod";
import { parseEnvironment } from "./environment";

const optionalNonEmptyString = z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).optional(),
);

const apiEnvironmentSchema = z
    .object({
        mode: z.enum(["development", "test", "production"]),
        containerized: z
            .enum(["true", "false"])
            .default("false")
            .transform((value) => value === "true"),
        port: z.coerce.number().int().min(1).max(65535),
        mongoUrl: z.string().min(1),
        mongoUser: optionalNonEmptyString,
        mongoPassword: optionalNonEmptyString,
        sessionSecret: z.string().min(1),
        oauthClientSecret: z.string().min(1),
        botId: z.string().min(1),
        botToken: z.string().min(1),
        apiServerAuthorization: z.string().min(1),
    })
    .superRefine((environment, context) => {
        if (environment.mode === "production") {
            if (environment.sessionSecret.length < 32) {
                context.addIssue({
                    code: "custom",
                    path: ["sessionSecret"],
                    message: "must be at least 32 characters in production",
                });
            }
            if (environment.apiServerAuthorization.length < 32) {
                context.addIssue({
                    code: "custom",
                    path: ["apiServerAuthorization"],
                    message: "must be at least 32 characters in production",
                });
            }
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

export type ApiEnvironment = z.infer<typeof apiEnvironmentSchema>;

type EnvironmentSource = Record<string, string | undefined>;

export function parseApiEnvironment(source: EnvironmentSource): ApiEnvironment {
    const requestedMode = source.API_MODE;
    const legacyMode =
        source.NODE_ENV === "production"
            ? "production"
            : source.NODE_ENV === "test"
              ? "test"
              : "development";

    return parseEnvironment("api", apiEnvironmentSchema, {
        mode: requestedMode ?? legacyMode,
        containerized: source.API_CONTAINERIZED,
        port: source.API_PORT ?? 2025,
        mongoUrl:
            source.API_MONGO_URL ??
            (source.API_CONTAINERIZED === "true"
                ? "mongodb://mongodb:27017/lutex?retryWrites=false"
                : "mongodb://localhost:27017/lutex?retryWrites=false"),
        mongoUser: source.API_MONGO_USER,
        mongoPassword: source.API_MONGO_PASSWORD,
        sessionSecret: source.API_SESSION_SECRET,
        oauthClientSecret: source.API_OAUTH_CLIENT_SECRET,
        botId: source.BOT_ID,
        botToken: source.BOT_TOKEN,
        apiServerAuthorization: source.API_SERVER_AUTHORIZATION,
    });
}
