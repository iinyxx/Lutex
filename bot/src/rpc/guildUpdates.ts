import type { GuildUpdate } from "@lutex/contracts/guild-update";
import config from "@config";
import { GuildUpdateRpcClient } from "@lutex/rpc/guild-updates";

export const guildUpdates = new GuildUpdateRpcClient(
    config.containerized ? "api-container:50052" : "127.0.0.1:50052",
    config.bot.token,
);

export function publishGuildUpdate(update: GuildUpdate): void {
    void guildUpdates.publish(update).catch(() => undefined);
}
