import type { BotRuntime } from "@classes/custom/botRuntime";
import ms from "@functions/javascript/time_functions/ms";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import AntiRaidModel from "@schemas/lutex/server/server_raid.schema";
import { Message } from "discord.js";

export default async function handleAntiMessageRaid(runtime: BotRuntime, { message }: { message: Message }) {
    const { guild, channel } = message
    if (!guild || !channel) return;

    const member = message.member;
    if (!member) return;

    if (member.user.bot) return;

    const guildPlugin = await PluginsSchema.findOne({ guildId: guild?.id, enabled: true, name: "antiraid" });
    if (!guildPlugin) return;

    const serverRaid = await AntiRaidModel.findOne({ guildId: guild.id, "messageSpam.enabled": true });
    if (!serverRaid) return;


    const memberMaxDate = serverRaid.joinSpam.settings.accountAge.enabled ? ms(`${serverRaid.joinSpam.settings.accountAge.date.split("_").join("")}`) : null
    if (memberMaxDate) {
        if (member.user.createdTimestamp > memberMaxDate) return;
    }

    const user = {
        id: member.id,
        date: Date.now(),
        messages: 0
    }

    runtime.services.antiMessageRaid.addUser(user, guild.id, channel.id);
    runtime.services.antiMessageRaid.checkRaiding(guild.id, channel.id, serverRaid.messageSpam.settings.noMessage, serverRaid.messageSpam.settings.time)
}
