import * as grpc from "@grpc/grpc-js";
import {
    guildMemberRolesSchema,
    guildSnapshotSchema,
    type GuildMemberRoles,
    type GuildSnapshot,
} from "@lutex/contracts/guild-snapshot";
import type { BotServiceHandlers } from "./generated/lutex/bot/v1/BotService";
import type { GuildSnapshot as ProtoGuildSnapshot } from "./generated/lutex/bot/v1/GuildSnapshot";
import { loadBotProto } from "./proto";

export interface BotRpcProvider {
    isReady(): boolean;
    fetchGuild(guildId: string): Promise<GuildSnapshot | null>;
    fetchMemberRoles(
        guildId: string,
        userId: string,
    ): Promise<GuildMemberRoles | null>;
}

export interface BotRpcServer {
    listen(address: string): Promise<number>;
    close(): Promise<void>;
}

export function toProtoGuild(guild: GuildSnapshot): ProtoGuildSnapshot {
    return {
        id: guild.id,
        name: guild.name,
        description: guild.description ?? undefined,
        icon: guild.icon ?? undefined,
        banner: guild.banner ?? undefined,
        ownerId: guild.owner_id,
        clientPosition: guild.clientPosition ?? undefined,
        channels: guild.channels.map((channel) => ({
            id: channel.id,
            name: channel.name,
            type: channel.type,
            parentId: channel.parentId ?? undefined,
            nsfw: channel.nsfw ?? undefined,
            position: channel.position,
        })),
        roles: guild.roles,
    };
}

function toServiceError(code: grpc.status, details: string): grpc.ServiceError {
    const error = new Error(details) as grpc.ServiceError;
    error.code = code;
    error.details = details;
    error.metadata = new grpc.Metadata();
    return error;
}

function isAuthorized(metadata: grpc.Metadata, token: string): boolean {
    const value = metadata.get("authorization")[0];
    return typeof value === "string" && value === `Bearer ${token}`;
}

function toGuildSnapshot(raw: unknown): GuildSnapshot {
    const parsed = guildSnapshotSchema.safeParse(raw);
    if (!parsed.success) {
        throw toServiceError(
            grpc.status.INTERNAL,
            "Bot returned an invalid guild snapshot",
        );
    }
    return parsed.data;
}

export function createBotRpcServer(
    token: string,
    provider: BotRpcProvider,
): BotRpcServer {
    const server = new grpc.Server();
    const botService = loadBotProto().lutex.bot.v1.BotService;

    const handlers: BotServiceHandlers = {
        Check(call, callback) {
            if (!isAuthorized(call.metadata, token)) {
                callback(
                    toServiceError(grpc.status.UNAUTHENTICATED, "Unauthorized"),
                    null,
                );
                return;
            }

            callback(null, { serving: provider.isReady() });
        },
        FetchGuild(call, callback) {
            const { guildId, requestId } = call.request;
            if (!isAuthorized(call.metadata, token)) {
                callback(
                    toServiceError(grpc.status.UNAUTHENTICATED, "Unauthorized"),
                    null,
                );
                return;
            }
            if (!guildId || !requestId) {
                callback(
                    toServiceError(
                        grpc.status.INVALID_ARGUMENT,
                        "Guild ID and request ID are required",
                    ),
                    null,
                );
                return;
            }
            if (!provider.isReady()) {
                callback(
                    toServiceError(grpc.status.UNAVAILABLE, "Bot is not ready"),
                    null,
                );
                return;
            }

            void provider
                .fetchGuild(guildId)
                .then((guild) => {
                    if (!guild) {
                        callback(null, { requestId, found: false });
                        return;
                    }
                    callback(null, {
                        requestId,
                        found: true,
                        guild: toProtoGuild(toGuildSnapshot(guild)),
                    });
                })
                .catch(() => {
                    callback(
                        toServiceError(
                            grpc.status.UNAVAILABLE,
                            "Guild lookup failed",
                        ),
                        null,
                    );
                });
        },
        FetchMember(call, callback) {
            const { guildId, requestId, userId } = call.request;
            if (!isAuthorized(call.metadata, token)) {
                callback(
                    toServiceError(grpc.status.UNAUTHENTICATED, "Unauthorized"),
                    null,
                );
                return;
            }
            if (!guildId || !requestId || !userId) {
                callback(
                    toServiceError(
                        grpc.status.INVALID_ARGUMENT,
                        "Guild ID, user ID, and request ID are required",
                    ),
                    null,
                );
                return;
            }
            if (!provider.isReady()) {
                callback(
                    toServiceError(grpc.status.UNAVAILABLE, "Bot is not ready"),
                    null,
                );
                return;
            }

            void provider
                .fetchMemberRoles(guildId, userId)
                .then((member) => {
                    if (!member) {
                        callback(null, { requestId, found: false, roles: [] });
                        return;
                    }
                    const parsed = guildMemberRolesSchema.safeParse(member);
                    if (!parsed.success) {
                        callback(
                            toServiceError(
                                grpc.status.INTERNAL,
                                "Bot returned invalid member roles",
                            ),
                            null,
                        );
                        return;
                    }
                    callback(null, {
                        requestId,
                        found: true,
                        roles: parsed.data.roles,
                    });
                })
                .catch(() => {
                    callback(
                        toServiceError(
                            grpc.status.UNAVAILABLE,
                            "Member lookup failed",
                        ),
                        null,
                    );
                });
        },
    };

    server.addService(botService.service, handlers);

    return {
        listen(address) {
            return new Promise((resolve, reject) => {
                server.bindAsync(
                    address,
                    grpc.ServerCredentials.createInsecure(),
                    (error, port) => {
                        if (error) {
                            reject(error);
                            return;
                        }
                        resolve(port);
                    },
                );
            });
        },
        close() {
            return new Promise((resolve) => {
                let closed = false;
                let forceCloseTimer: ReturnType<typeof setTimeout> | undefined;
                const finish = () => {
                    if (closed) return;
                    closed = true;
                    if (forceCloseTimer) clearTimeout(forceCloseTimer);
                    resolve();
                };
                forceCloseTimer = setTimeout(() => {
                    server.forceShutdown();
                    finish();
                }, 5_000);

                server.tryShutdown(finish);
            });
        },
    };
}
