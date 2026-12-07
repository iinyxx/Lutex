import type { BotRuntime } from "@classes/custom/botRuntime";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import MutedUsersModel from "@schemas/lutex/server/actions/muted_members.schema";

export default {
    event: "guildMemberUnmute",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, guildId, member, type) {
    try {
        const guild = await runtime.discord.guilds.fetch(guildId);
        if (!guild) return false;


        if (type === "text") {
            const muteRole = guild.roles.cache.find(role => role.name === 'Muted');
            if (!muteRole) return false;

            await guild.members.cache.get(member)?.roles.remove(muteRole);
            await MutedUsersModel.findOneAndDelete({ guildId: guild.id, user: member, type: "text" });
            runtime.services.moderation.removeMute(guildId, member);
        } else {
            try {
                const guildMember = await guild.members.fetch(member)
                if (guildMember) {
                    await guildMember.voice.setMute(false)
                }
                await MutedUsersModel.findOneAndDelete({ guildId: guild.id, user: member, type: "voice" });
                runtime.services.moderation.removeMute(guildId, member);
            } catch { }
        }
    } catch (err) {
        return false;
    }
    return true;
}
