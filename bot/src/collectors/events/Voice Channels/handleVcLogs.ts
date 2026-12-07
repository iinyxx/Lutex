import type { BotRuntime } from "@classes/custom/botRuntime";
import { VCLogs, VcSwitchLogs } from "@interfaces/LutexEvents";
import AuditLogsSchema from "@schemas/lutex/server/server_logs.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import { VoiceState, Channel, AuditLogEvent } from "discord.js";

export default async function handleVcLogs(runtime: BotRuntime, oldState: VoiceState, newState: VoiceState) {

    try {

        const guild = newState.guild ? newState.guild : oldState.guild;
        if (!guild) return;


        const guildPlugin = await PluginsSchema.findOne({ guildId: guild.id, enabled: true, name: "auditlogs" });
        if (!guildPlugin) return;

        let type: "left" | "joined" | "switch" | null = null;
        if (oldState.channelId === newState.channelId) return;
        if (oldState.channelId && !newState.channelId) type = "left";
        if (!oldState.channelId && newState.channelId) type = "joined";
        if (oldState.channelId && newState.channelId) type = "switch";
        if (type === null) return;

        const userId = oldState.id ?? newState.id;
        let user;
        try {
            user = await guild.members.fetch(userId);
        } catch { }
        if (!user) return;

        let oldChannel: Channel | null = null;
        let newChannel: Channel | null = null;

        try {
            oldChannel = (await guild.channels.fetch(oldState?.channelId ?? "")) as Channel;
        } catch (err) { }
        try {
            newChannel = (await guild.channels.fetch(newState?.channelId ?? "")) as Channel;
        } catch (err) { }
        if (!oldChannel && !newChannel) return;

        const channel: Channel | null = type === "left" ? oldChannel : type === "joined" ? newChannel : null;

        if (type === "joined" || type === "left") {
            const log = await AuditLogsSchema.findOne({ guildId: guild.id, type: type === "joined" ? "member_vc_join" : "member_vc_leave", enabled: true });
            if (!log) return;
            if (!log?.channel) return;
            const logChannel = guild.channels.cache.get(log?.channel);
            if (!logChannel) return;

            const data: VCLogs = {
                channel: channel as Channel,
                user: user.user,
                executorId: user?.id,
            };
            return runtime.events.emitEvent(type === "joined" ? "logVcJoin" : "logVcLeave", data, guild, logChannel, user.user, log);
        }

        if (type === "switch") {
            const log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "member_move", enabled: true });
            if (!log) return;
            if (!log?.channel) return;
            const logChannel = guild.channels.cache.get(log?.channel);
            if (!logChannel) return;

            const auditLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberMove, limit: 1 });

            const lastLog = auditLogs.entries
                .first();
            if (!lastLog) return;


            const executor = lastLog.executor;

            const data: VcSwitchLogs = {
                oldChannel: oldChannel as Channel ?? null,
                newChannel: newChannel as Channel ?? null,
                user: user.user,
                executor: executor || null,
            };

            return runtime.events.emitEvent("logVcSwitch", data, guild, logChannel, executor, log);
        }
    } catch (err) {
        console.log(err)
    }
}
