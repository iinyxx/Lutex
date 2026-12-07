import API from "@axios/api";
import {
    guildCommandsPatchRequestSchema,
    guildCommandsPatchResponseSchema,
    guildCommandsResponseSchema,
    type GuildCommand,
    type GuildCommandsPatchRequest,
} from "@lutex/contracts/guild-commands";

export const guildCommandsQueryKey = (guildId: string) =>
    ["guild", guildId, "commands"] as const;

export async function fetchGuildCommands(
    guildId: string,
): Promise<GuildCommand[]> {
    const response = await API.get(`/guild/${guildId}/commands`);
    const parsed = guildCommandsResponseSchema.safeParse(response.data);
    if (!parsed.success) {
        throw new Error("Invalid guild commands response");
    }

    return parsed.data.commands;
}

export async function saveGuildCommands(
    guildId: string,
    request: GuildCommandsPatchRequest,
): Promise<void> {
    const payload = guildCommandsPatchRequestSchema.parse(request);
    const response = await API.patch(`/guild/${guildId}/commands`, payload);
    const parsed = guildCommandsPatchResponseSchema.safeParse(response.data);
    if (!parsed.success) {
        throw new Error("Invalid guild commands update response");
    }
}
