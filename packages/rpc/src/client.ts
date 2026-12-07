import * as grpc from "@grpc/grpc-js";
import { randomUUID } from "node:crypto";
import {
    guildMemberRolesSchema,
    type GuildMemberRoles,
    guildSnapshotSchema,
    type GuildSnapshot,
} from "@lutex/contracts/guild-snapshot";
import type { ProtoGrpcType } from "./generated/bot";
import { loadBotProto } from "./proto";

type BotServiceClient = InstanceType<
    ProtoGrpcType["lutex"]["bot"]["v1"]["BotService"]
>;

function fromProtoGuild(
    raw: NonNullable<
        import("./generated/lutex/bot/v1/FetchGuildResponse").FetchGuildResponse__Output["guild"]
    >,
): GuildSnapshot {
    const parsed = guildSnapshotSchema.safeParse({
        id: raw.id,
        name: raw.name,
        description: raw.description ?? null,
        icon: raw.icon ?? null,
        banner: raw.banner ?? null,
        owner_id: raw.ownerId,
        clientPosition: raw.clientPosition ?? null,
        channels: raw.channels.map((channel) => ({
            id: channel.id,
            name: channel.name,
            type: channel.type,
            parentId: channel.parentId ?? null,
            nsfw: channel.nsfw ?? null,
            position: channel.position,
        })),
        roles: raw.roles,
    });
    if (!parsed.success) throw new Error("Invalid guild snapshot response");
    return parsed.data;
}

export class BotRpcClient {
    private readonly client: BotServiceClient;

    constructor(
        target: string,
        private readonly token: string,
        private readonly timeoutMs = 5_000,
    ) {
        const Client = loadBotProto().lutex.bot.v1.BotService;
        this.client = new Client(
            target,
            grpc.credentials.createInsecure(),
        ) as BotServiceClient;
    }

    async fetchGuild(guildId: string): Promise<GuildSnapshot | null> {
        const requestId = randomUUID();
        const metadata = this.metadata();
        const response = await new Promise<
            import("./generated/lutex/bot/v1/FetchGuildResponse").FetchGuildResponse__Output
        >((resolve, reject) => {
            this.client.FetchGuild(
                { requestId, guildId },
                metadata,
                { deadline: Date.now() + this.timeoutMs },
                (error, result) => {
                    if (error || !result) {
                        reject(error ?? new Error("Empty guild lookup response"));
                        return;
                    }
                    resolve(result);
                },
            );
        });

        if (response.requestId !== requestId) {
            throw new Error("Mismatched guild lookup response");
        }
        if (!response.found) return null;
        if (!response.guild) {
            throw new Error("Guild lookup response is missing its guild");
        }
        return fromProtoGuild(response.guild);
    }

    async fetchMemberRoles(
        guildId: string,
        userId: string,
    ): Promise<GuildMemberRoles | null> {
        const requestId = randomUUID();
        const metadata = this.metadata();
        const response = await new Promise<
            import("./generated/lutex/bot/v1/FetchMemberResponse").FetchMemberResponse__Output
        >((resolve, reject) => {
            this.client.FetchMember(
                { requestId, guildId, userId },
                metadata,
                { deadline: Date.now() + this.timeoutMs },
                (error, result) => {
                    if (error || !result) {
                        reject(error ?? new Error("Empty member lookup response"));
                        return;
                    }
                    resolve(result);
                },
            );
        });

        if (response.requestId !== requestId) {
            throw new Error("Mismatched member lookup response");
        }
        if (!response.found) return null;
        const parsed = guildMemberRolesSchema.safeParse({
            roles: response.roles,
        });
        if (!parsed.success) {
            throw new Error("Invalid member roles response");
        }
        return parsed.data;
    }

    async check(): Promise<boolean> {
        const metadata = this.metadata();
        const response = await new Promise<
            import("./generated/lutex/bot/v1/HealthCheckResponse").HealthCheckResponse__Output
        >((resolve, reject) => {
            this.client.Check(
                {},
                metadata,
                { deadline: Date.now() + this.timeoutMs },
                (error, result) => {
                    if (error || !result) {
                        reject(error ?? new Error("Empty health check response"));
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

    private metadata(): grpc.Metadata {
        const metadata = new grpc.Metadata();
        metadata.set("authorization", `Bearer ${this.token}`);
        return metadata;
    }
}
