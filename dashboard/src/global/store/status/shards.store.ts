"use client";

import { create } from "zustand";
type statusTypes = 0 | 1 | 2 | 3;

interface ShardsInfos {
    id: number;
    status: statusTypes;
    ping: number;
    guilds: number;
    lastPingTimestamp: number;
}

export interface ShardsList {
    clusterId: number;
    shardIds: number[];
    guildCount: number;
    totalMembers: number;
    channelCount: number;
    uptime: number;
    memoryUsage: {
        user: number;
        system: number;
    };
    totalUptime: number;
    shardCount: number;
    ping: number;
    shards: ShardsInfos[];
    status: statusTypes;
    errorCount: number;
    lastError?: string;
    lastErrorTimestamp?: number;
    lastDisconnectTimestamp?: number;
    lastReconnectTimestamp?: number;
    reconnectAttempts: number;
}

export interface BotInfo {
    guilds: number;
    users: number;
    memory: string;
    avgPing: number;
}

type storeStatus = "loading" | "loaded" | "error" | "forbidden";
interface StoreState {
    shards?: {
        infos: BotInfo;
        shards: ShardsList[];
    };
    status: storeStatus;
    error: string | null;
    isFetched: boolean;
    setShards: (shards: ShardsList[]) => void;
    updateBotInfo: (partialInfo: Partial<BotInfo>) => void;
    updateClusterStatus: (clusterId: number, status: statusTypes) => void;
    updateShardStatus: (
        clusterId: number,
        shardId: number,
        status: statusTypes,
    ) => void;
    increaseShardGuilds: (
        clusterId: number,
        shardId: number,
        increment: number,
    ) => void;
    updateStatus: (status: storeStatus) => void;
    updateIsFetched: (isFetched: boolean) => void;
}

const bytesToMB = (bytes: number): string =>
    `${(bytes / 1024 / 1024).toFixed(2)} MB`;

const recalculateBotInfo = (shards: ShardsList[]): BotInfo => {
    const totalGuilds = shards.reduce((acc, val) => acc + val.guildCount, 0);
    const totalUsers = shards.reduce((acc, val) => acc + val.totalMembers, 0);
    const totalMemory = shards.reduce(
        (acc, val) => acc + val.memoryUsage.user + val.memoryUsage.system,
        0,
    );
    const reducedMemory = bytesToMB(totalMemory);
    const totalPing = shards.reduce((acc, val) => acc + val.ping, 0);
    const averagePing = shards.length > 0 ? totalPing / shards.length : 0;

    return {
        guilds: totalGuilds,
        users: totalUsers,
        memory: reducedMemory,
        avgPing: averagePing,
    };
};

const useShardsStore = create<StoreState>((set) => ({
    shards: undefined,
    status: "loading",
    error: null,
    isFetched: false,

    updateStatus: (status: storeStatus) => {
        set({
            status,
        });
    },

    updateIsFetched: (isFetched: boolean) => {
        set({
            isFetched,
        });
    },

    setShards: (shards) => {
        set({
            shards: {
                infos: recalculateBotInfo(shards),
                shards,
            },
        });
    },

    updateBotInfo: (partialInfo) =>
        set((state) => ({
            shards: state.shards
                ? {
                      ...state.shards,
                      infos: { ...state.shards.infos, ...partialInfo },
                  }
                : undefined,
        })),

    updateClusterStatus: (clusterId, status) =>
        set((state) => ({
            shards: state.shards
                ? {
                      ...state.shards,
                      shards: state.shards.shards.map((cluster) =>
                          cluster.clusterId === clusterId
                              ? { ...cluster, status }
                              : cluster,
                      ),
                  }
                : undefined,
        })),

    updateShardStatus: (clusterId, shardId, status) =>
        set((state) => ({
            shards: state.shards
                ? {
                      ...state.shards,
                      shards: state.shards.shards.map((cluster) =>
                          cluster.clusterId === clusterId
                              ? {
                                    ...cluster,
                                    shards: cluster.shards.map((shard) =>
                                        shard.id === shardId
                                            ? { ...shard, status }
                                            : shard,
                                    ),
                                }
                              : cluster,
                      ),
                  }
                : undefined,
        })),

    increaseShardGuilds: (clusterId, shardId, increment) =>
        set((state) => {
            if (!state.shards) return {};

            const updatedShards = state.shards.shards.map((cluster) =>
                cluster.clusterId === clusterId
                    ? {
                          ...cluster,
                          guildCount: cluster.guildCount + increment,
                          shards: cluster.shards.map((shard) =>
                              shard.id === shardId
                                  ? {
                                        ...shard,
                                        guilds: shard.guilds + increment,
                                    }
                                  : shard,
                          ),
                      }
                    : cluster,
            );

            return {
                shards: {
                    infos: recalculateBotInfo(updatedShards),
                    shards: updatedShards,
                },
            };
        }),
}));

export default useShardsStore;
