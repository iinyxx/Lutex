import type { APIChannel, APIGuild, APIGuildMember } from "discord-api-types/v10";

export default interface DefaultGuild extends APIGuild {
    clientPosition: number | null;
    channels: APIChannel[];
    members: APIGuildMember[];
}
