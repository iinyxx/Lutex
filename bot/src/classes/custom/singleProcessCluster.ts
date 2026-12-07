import type { Client } from "discord.js";

interface BroadcastOptions {
  context?: Record<string, unknown>;
}

export default function createSingleProcessCluster(client: Client) {
  const localCluster = {
    id: 0,
    shardList: [0],
    totalShards: 1,
    ready: false,
    uptime: Date.now(),
  };

  client.once("clientReady", () => {
    localCluster.ready = true;
  });

  return {
    id: 0,
    isSharded: false,
    shardList: localCluster.shardList,
    info: { TOTAL_SHARDS: 1, CLUSTER_COUNT: 1 },
    clusters: new Map([[0, localCluster]]),
    on(event: string, listener: (...args: any[]) => void) {
      if (event === "ready") client.once("clientReady", listener);
      return this;
    },
    async broadcastEval<T>(
      callback: (client: Client, context: Record<string, unknown>) => T | Promise<T>,
      options: BroadcastOptions = {}
    ): Promise<T[]> {
      const context = {
        ...options.context,
        clusterId: 0,
        shardId: 0,
      };
      return [await callback(client, context)];
    },
    async evalOnManager(): Promise<null> {
      return null;
    },
    send() {},
  };
}
