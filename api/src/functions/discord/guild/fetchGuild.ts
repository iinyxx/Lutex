import type { GuildSnapshot } from "@lutex/contracts/guild-snapshot";
import botRpcClient from "./botRpcClient";

export default async function fetchDiscordGuild(
    guildId: string,
): Promise<GuildSnapshot | null> {
    try {
        return await botRpcClient.fetchGuild(guildId);
    } catch {
        return null;
    }
}
