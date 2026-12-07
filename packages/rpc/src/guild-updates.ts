import { serviceError } from "./service-error";
import * as grpc from "@grpc/grpc-js";
import { randomUUID } from "node:crypto";
import {
    guildUpdateSchema,
    type GuildUpdate,
} from "@lutex/contracts/guild-update";
import type { ProtoGrpcType } from "./generated/bot";
import type { GuildUpdateServiceHandlers } from "./generated/lutex/bot/v1/GuildUpdateService";
import { rpcListener } from "./listener";
import { loadBotProto } from "./proto";

type GuildUpdateServiceClient = InstanceType<
    ProtoGrpcType["lutex"]["bot"]["v1"]["GuildUpdateService"]
>;

export interface GuildUpdateRpcServer {
    listen(address: string): Promise<number>;
    close(): Promise<void>;
}

function isAuthorized(metadata: grpc.Metadata, token: string): boolean {
    return metadata.get("authorization")[0] === `Bearer ${token}`;
}

function parseUpdate(request: {
    guildId: string;
    kind: string;
    entityId: string;
    clientPosition?: number;
    payloadJson: string;
}): GuildUpdate | null {
    let payload: unknown;
    if (request.payloadJson) {
        try {
            payload = JSON.parse(request.payloadJson);
        } catch {
            return null;
        }
    }

    let candidate: unknown;
    switch (request.kind) {
        case "guild-updated":
            candidate = { kind: request.kind, guildId: request.guildId, guild: payload };
            break;
        case "role-updated":
            candidate = {
                kind: request.kind,
                guildId: request.guildId,
                role: payload,
                clientPosition: request.clientPosition,
            };
            break;
        case "role-deleted":
            candidate = {
                kind: request.kind,
                guildId: request.guildId,
                roleId: request.entityId,
                clientPosition: request.clientPosition,
            };
            break;
        case "channel-updated":
            candidate = {
                kind: request.kind,
                guildId: request.guildId,
                channel: payload,
            };
            break;
        case "channel-deleted":
            candidate = {
                kind: request.kind,
                guildId: request.guildId,
                channelId: request.entityId,
            };
            break;
        case "client-position-updated":
            candidate = {
                kind: request.kind,
                guildId: request.guildId,
                clientPosition: request.clientPosition,
            };
            break;
        default:
            return null;
    }

    const parsed = guildUpdateSchema.safeParse(candidate);
    return parsed.success ? parsed.data : null;
}

export function createGuildUpdateRpcServer(
    token: string,
    publish: (update: GuildUpdate) => void | Promise<void>,
    registerServices?: (server: grpc.Server) => void,
): GuildUpdateRpcServer {
    const server = new grpc.Server();
    registerServices?.(server);
    const service = loadBotProto().lutex.bot.v1.GuildUpdateService;
    const handlers: GuildUpdateServiceHandlers = {
        Check(call, callback) {
            if (!isAuthorized(call.metadata, token)) {
                callback(serviceError(grpc.status.UNAUTHENTICATED, "Unauthorized"), null);
                return;
            }
            callback(null, { serving: true });
        },
        PublishGuildUpdate(call, callback) {
            const { requestId } = call.request;
            if (!isAuthorized(call.metadata, token)) {
                callback(serviceError(grpc.status.UNAUTHENTICATED, "Unauthorized"), null);
                return;
            }
            if (!requestId) {
                callback(serviceError(grpc.status.INVALID_ARGUMENT, "Request ID is required"), null);
                return;
            }

            const update = parseUpdate(call.request);
            if (!update) {
                callback(serviceError(grpc.status.INVALID_ARGUMENT, "Invalid guild update"), null);
                return;
            }

            void Promise.resolve()
                .then(() => publish(update))
                .then(
                () => callback(null, { requestId }),
                () => callback(serviceError(grpc.status.UNAVAILABLE, "Guild update could not be delivered"), null),
                );
        },
    };
    server.addService(service.service, handlers);

    return rpcListener(server);
}

export class GuildUpdateRpcClient {
    private readonly client: GuildUpdateServiceClient;

    constructor(
        target: string,
        private readonly token: string,
        private readonly timeoutMs = 2_000,
    ) {
        const Client = loadBotProto().lutex.bot.v1.GuildUpdateService;
        this.client = new Client(
            target,
            grpc.credentials.createInsecure(),
        ) as GuildUpdateServiceClient;
    }

    async publish(update: GuildUpdate): Promise<void> {
        const requestId = randomUUID();
        const request = {
            requestId,
            guildId: update.guildId,
            kind: update.kind,
            entityId:
                update.kind === "role-deleted"
                    ? update.roleId
                    : update.kind === "channel-deleted"
                      ? update.channelId
                      : "",
            clientPosition:
                update.kind === "role-updated" ||
                update.kind === "role-deleted" ||
                update.kind === "client-position-updated"
                    ? update.clientPosition
                    : undefined,
            payloadJson:
                update.kind === "guild-updated"
                    ? JSON.stringify(update.guild)
                    : update.kind === "role-updated"
                    ? JSON.stringify(update.role)
                    : update.kind === "channel-updated"
                      ? JSON.stringify(update.channel)
                      : "",
        };
        const metadata = new grpc.Metadata({ waitForReady: true });
        metadata.set("authorization", `Bearer ${this.token}`);

        const response = await new Promise<
            import("./generated/lutex/bot/v1/GuildUpdateResponse").GuildUpdateResponse__Output
        >((resolve, reject) => {
            this.client.PublishGuildUpdate(
                request,
                metadata,
                { deadline: Date.now() + this.timeoutMs },
                (error, result) => {
                    if (error || !result) {
                        reject(error ?? new Error("Empty guild update response"));
                        return;
                    }
                    resolve(result);
                },
            );
        });

        if (response.requestId !== requestId) {
            throw new Error("Mismatched guild update response");
        }
    }

    async check(): Promise<boolean> {
        const metadata = new grpc.Metadata();
        metadata.set("authorization", `Bearer ${this.token}`);
        const response = await new Promise<
            import("./generated/lutex/bot/v1/HealthCheckResponse").HealthCheckResponse__Output
        >((resolve, reject) => {
            this.client.Check(
                {},
                metadata,
                { deadline: Date.now() + this.timeoutMs },
                (error, result) => {
                    if (error || !result) {
                        reject(error ?? new Error("Empty guild update health response"));
                        return;
                    }
                    resolve(result);
                },
            );
        });
        return response.serving;
    }

    close(): void {
        this.client.close();
    }
}
