import type { BotRuntime } from "@classes/custom/botRuntime";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import { TextChannel } from "discord.js";

export default {
    event: "MessageRaidDeactivated",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, guildId, members, raidDate, serverAntiRaid, guild, actions, channel) {

    if (serverAntiRaid.messageSpam.message.channel) {
        const logChannel = guild.channels.cache.get(serverAntiRaid.messageSpam.message.channel) as TextChannel
        if (!logChannel) return;
        try {
            await logChannel.send({
                content: serverAntiRaid.messageSpam.message.end
                    .split("[count]").join(members.length.toString())
                    .split("[members]").join(members.map(m => `<@${m.id}>`).join(", "))
                    .split("[membersName]").join(members.map(m => m.user.username).join(", "))
                    .split("[raidStarted]").join(`${Math.floor(raidDate / 1000)}`)
                    .split("[noActions]").join(actions.toString())
                    .split("[channel]").join(`${channel}`)
                ,
            })
        } catch (err) { }
    }
    runtime.services.antiMessageRaid.deactivateRaiding(guildId, channel.id)

}
