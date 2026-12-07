import type { BotRuntime } from "@classes/custom/botRuntime";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import { TextChannel } from "discord.js";

export default {
    event: "JoinRaidDeactivated",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, guildId, members, raidDate, serverAntiRaid, guild, actions) {

    if (serverAntiRaid.joinSpam.message.channel) {
        const logChannel = guild.channels.cache.get(serverAntiRaid.joinSpam.message.channel) as TextChannel
        if (!logChannel) return;
        try {
            await logChannel.send({
                content: serverAntiRaid.joinSpam.message.end
                    .split("[count]").join(members.length.toString())
                    .split("[members]").join(members.map(m => `<@${m.id}>`).join(", "))
                    .split("[membersName]").join(members.map(m => m.user.username).join(", "))
                    .split("[raidStarted]").join(`${Math.floor(raidDate / 1000)}`)
                    .split("[noActions]").join(actions.toString())
                ,
            })
        } catch (err) { }
    }
    runtime.services.antiJoinsRaid.deactivateRaiding(guildId)

}
