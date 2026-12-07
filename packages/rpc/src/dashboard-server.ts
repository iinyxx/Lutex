import { serviceError } from "./service-error";
import * as grpc from "@grpc/grpc-js";
import type { GuildSnapshot } from "@lutex/contracts/guild-snapshot";
import type { DashboardServiceHandlers } from "./generated/lutex/bot/v1/DashboardService";
import { loadBotProto } from "./proto";
import { toProtoGuild } from "./server";

interface DashboardProvider {
    fetchGuild(guildId: string, cookie: string): Promise<GuildSnapshot | null>;
    canUpload(guildId: string, page: string, cookie: string): Promise<boolean>;
}

export function registerDashboardService(server: grpc.Server, token: string, provider: DashboardProvider) {
    function authenticated<Request, Response>(
        run: (request: Request, cookie: string) => Promise<Response>,
    ): grpc.handleUnaryCall<Request, Response> {
        return (call, callback) => {
            if (!token || call.metadata.get("authorization")[0] !== `Bearer ${token}`) {
                callback(serviceError(grpc.status.UNAUTHENTICATED, "Unauthorized"), null);
                return;
            }
            const cookie = call.metadata.get("cookie")[0];
            if (typeof cookie !== "string" || !cookie) {
                callback(serviceError(grpc.status.UNAUTHENTICATED, "Missing session"), null);
                return;
            }
            void run(call.request, cookie).then(
                result => callback(null, result),
                () => callback(serviceError(grpc.status.UNAVAILABLE, "Lookup failed"), null),
            );
        };
    }

    const handlers: DashboardServiceHandlers = {
        GetDashboardGuild: authenticated(async ({ guildId }, cookie) => {
            const guild = await provider.fetchGuild(guildId, cookie);
            return guild ? { guild: toProtoGuild(guild) } : {};
        }),
        CheckUploadAccess: authenticated(async ({ guildId, page }, cookie) => ({
            allowed: await provider.canUpload(guildId, page, cookie),
        })),
    };
    server.addService(loadBotProto().lutex.bot.v1.DashboardService.service, handlers);
}
