import API from "@axios/api";
import type { AutoModInterface } from "@/global/store/database/guilds/automod/automod.store";

export const guildAutomodQueryKey = (guildId: string) =>
    ["guild", guildId, "automod"] as const;

export async function fetchGuildAutomod(
    guildId: string,
): Promise<AutoModInterface> {
    const response = await API.get(`/guild/${guildId}/automod`);
    return response.data?.automod;
}
