import type { BotRuntime } from "@classes/custom/botRuntime";
import LogsCheckChannelsValidation from "@functions/discord/logs/logs.checkchannelsvalidation";
import AuditLogsSchema from "@schemas/lutex/server/server_logs.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import { Message, PartialMessage } from "discord.js";

export default async function handleMessagesLogs(runtime: BotRuntime, message: Message | PartialMessage) {

    const { guild } = message
    if (!guild) return;

    const guildPlugin = await PluginsSchema.findOne({ guildId: guild?.id, enabled: true, name: "auditlogs" });
    if (!guildPlugin) return;

    // const lastMessageLog = await guild?.fetchAuditLogs({ type: AuditLogEvent.MessageDelete, limit: 5 })
    // lastMessageLog?.entries.filter((entry) => entry.targetId === message.author?.id).first()
    // console.log(lastMessageLog)

    let log = await AuditLogsSchema.findOne({ guildId: guild?.id, type: "message_delete", enabled: true })
    if (!log) return;
    if (!log?.channel) return;
    let channel = guild?.channels.cache.get(log?.channel)
    if (!channel) return;

    const channelValidation = LogsCheckChannelsValidation({ channels: log.channels ?? [], selectedChannel: message.channel.id ?? "", type: log?.channelsState ?? "enabled" })
    if (!channelValidation) return;

    runtime.events.emitEvent("logMessageDelete", message as Message, guild, channel, null, log)
}