import type { GuildMemberRoles } from "@lutex/contracts/guild-snapshot";
import botRpcClient from "./botRpcClient";

interface FetchMemberOptions {
    guildId: string;
    memberId: string;
}

export default async function fetchDiscordMember({
    guildId,
    memberId,
}: FetchMemberOptions): Promise<GuildMemberRoles | null> {
    try {
        return await botRpcClient.fetchMemberRoles(guildId, memberId);
    } catch {
        return null;
    }
}
