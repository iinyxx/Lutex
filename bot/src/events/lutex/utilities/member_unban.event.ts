import type { BotRuntime } from "@classes/custom/botRuntime";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import BannedUsersModel from "@schemas/lutex/server/actions/banned_members.schema";

export default {
    event: "GuildMemberUnban",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, guildId, member) {
    try {
        const guild = await runtime.discord.guilds.fetch(guildId);
        if (!guild) return false;


        await guild.members.unban(member);
        await BannedUsersModel.findOneAndDelete({ guildId: guild.id, user: member });
        runtime.services.moderation.removeBan(guildId, member);
    } catch (err) {
        return false;
    }
    return true;
}
