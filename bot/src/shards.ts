import { stopTimers } from "./scheduling/timers";
import { ClusterManager, HeartbeatManager } from "discord-hybrid-sharding";
import config from "@config";
import { createBotRpcServer } from "@lutex/rpc/server";
import type { BotRpcServer } from "@lutex/rpc/server";
import type { GuildSnapshot } from "@lutex/contracts/guild-snapshot";
import type { Guild } from "discord.js";

const rpcAddress = "0.0.0.0:50051";

function registerShutdown(
    rpcServer: BotRpcServer,
    stopBot: () => void,
): void {
    let shuttingDown = false;
    const shutdown = () => {
        if (shuttingDown) return;
        shuttingDown = true;
        stopTimers();

        const finish = (exitCode: number) => {
            try {
                stopBot();
            } catch {
                exitCode = 1;
            }
            process.exit(exitCode);
        };

        void rpcServer
            .close()
            .then(() => finish(0), () => finish(1));
    };

    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
}

function toGuildSnapshot(guild: Guild): GuildSnapshot {
    return {
        id: guild.id,
        name: guild.name,
        description: guild.description,
        icon: guild.icon,
        banner: guild.banner,
        owner_id: guild.ownerId,
        clientPosition: guild.members.me?.roles.highest.position ?? null,
        channels: guild.channels.cache.map((channel) => {
            const details = channel as typeof channel & {
                nsfw?: boolean | null;
                position?: number;
            };
            return {
                id: channel.id,
                name: channel.name,
                type: channel.type,
                parentId: channel.parentId,
                nsfw: details.nsfw ?? null,
                position: details.position ?? 0,
            };
        }),
        roles: guild.roles.cache.map((role) => ({
            id: role.id,
            name: role.name,
            color: role.color,
            permissions: role.permissions.bitfield.toString(),
            position: role.position,
            hoist: role.hoist,
            managed: role.managed,
            mentionable: role.mentionable,
        })),
    };
}

async function startBot() {
    if (!config.sharding.enabled) {
        const { initializeBot } = await import("./startup/initializeBot");
        const client = await initializeBot();
        const rpcServer = createBotRpcServer(config.bot.token, {
            isReady: () => client.discord.isReady(),
            async fetchGuild(guildId) {
                const guild = client.discord.guilds.cache.get(guildId);
                return guild ? toGuildSnapshot(guild) : null;
            },
            async fetchMemberRoles(guildId, userId) {
                const guild = client.discord.guilds.cache.get(guildId);
                if (!guild) return null;
                const member =
                    guild.members.cache.get(userId) ??
                    (await guild.members.fetch(userId).catch(() => null));
                return member
                    ? { roles: member.roles.cache.map((role) => role.id) }
                    : null;
            },
        });
        await rpcServer.listen(rpcAddress);
        const { guildUpdates } = await import("./rpc/guildUpdates");
        registerShutdown(rpcServer, () => {
            guildUpdates.close();
            client.discord.destroy();
        });
        return;
    }

    const manager = new ClusterManager(`./src/worker.ts`, config.cluster);
    const rpcServer = createBotRpcServer(config.bot.token, {
        isReady: () =>
            manager.totalClusters > 0 &&
            manager.clusters.size === manager.totalClusters &&
            Array.from(manager.clusters.values()).every((cluster) => cluster.ready),
        async fetchGuild(guildId) {
            const results = await manager.broadcastEval(
                (client, context) => {
                    const guild = client.guilds.cache.get(context.guildId);
                    if (!guild) return null;

                    return {
                        id: guild.id,
                        name: guild.name,
                        description: guild.description,
                        icon: guild.icon,
                        banner: guild.banner,
                        owner_id: guild.ownerId,
                        clientPosition:
                            guild.members.me?.roles.highest.position ?? null,
                        channels: guild.channels.cache.map((channel) => ({
                            id: channel.id,
                            name: channel.name,
                            type: channel.type,
                            parentId: channel.parentId,
                            nsfw: channel.nsfw ?? null,
                            position: channel.position,
                        })),
                        roles: guild.roles.cache.map((role) => ({
                            id: role.id,
                            name: role.name,
                            color: role.color,
                            permissions: role.permissions.bitfield.toString(),
                            position: role.position,
                            hoist: role.hoist,
                            managed: role.managed,
                            mentionable: role.mentionable,
                        })),
                    };
                },
                { context: { guildId }, timeout: 5_000 },
            );
            return results.find((result) => result !== null) ?? null;
        },
        async fetchMemberRoles(guildId, userId) {
            const results = await manager.broadcastEval(
                async (client, context) => {
                    const guild = client.guilds.cache.get(context.guildId);
                    if (!guild) return null;
                    const member =
                        guild.members.cache.get(context.userId) ??
                        (await guild.members
                            .fetch(context.userId)
                            .catch(() => null));
                    return member
                        ? {
                              roles: member.roles.cache.map((role) => role.id),
                          }
                        : null;
                },
                { context: { guildId, userId }, timeout: 5_000 },
            );
            return results.find((result) => result !== null) ?? null;
        },
    });
    await rpcServer.listen(rpcAddress);

    manager.extend(new HeartbeatManager(config.clusterHeartBeat));
    registerShutdown(rpcServer, () => {
        manager.respawn = false;
        for (const heartbeat of manager.heartbeat?.clusters.values() ?? []) {
            heartbeat.stop();
        }
        manager.heartbeat?.clusters.clear();
        for (const cluster of manager.clusters.values()) {
            cluster.kill({ force: true, reason: "shutdown" });
        }
    });

    await manager.spawn({ timeout: 30000, delay: 10000, amount: "auto" });
}

await startBot();
