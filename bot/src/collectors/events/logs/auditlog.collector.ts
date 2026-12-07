import type { BotRuntime } from "@classes/custom/botRuntime";
import LogsCheckChannelsValidation from "@functions/discord/logs/logs.checkchannelsvalidation";
import LogsCheckRolesValidation from "@functions/discord/logs/logs.checkvalidation";
import LutexEvents from "@interfaces/LutexEvents";
import AuditLogsSchema from "@schemas/lutex/server/server_logs.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import { AuditLogEvent, Guild, GuildAuditLogsEntry, TextChannel, Webhook } from "discord.js";


export default async function AuditHandler(runtime: BotRuntime, auditLog: GuildAuditLogsEntry, guild: Guild) {
    const { action, executorId, target, targetId, changes } = auditLog

    const guildPlugin = await PluginsSchema.findOne({ guildId: guild.id, enabled: true, name: "auditlogs" })
    if (!guildPlugin) return;


    if (action === AuditLogEvent.GuildUpdate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "guild_update", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logGuildUpdate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.ChannelCreate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "channel_create", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logChannelCreate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.ChannelDelete) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "channel_delete", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        const channelValidation = LogsCheckChannelsValidation({ channels: log.channels ?? [], selectedChannel: targetId ?? (target as TextChannel)?.id ?? "", type: log?.channelsState ?? "enabled" })
        if (!channelValidation) return;

        runtime.events.emitEvent("logChannelDelete", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.ChannelOverwriteCreate || action === AuditLogEvent.ChannelOverwriteDelete || action === AuditLogEvent.ChannelOverwriteUpdate || action === AuditLogEvent.ChannelUpdate) {

        const logType = action === AuditLogEvent.ChannelOverwriteCreate ? "channel_overwrite_create" : action === AuditLogEvent.ChannelOverwriteDelete ? "channel_overwrite_delete" : action === AuditLogEvent.ChannelOverwriteUpdate ? "channel_overwrite_update" : "channel_update"

        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: logType, enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        const channelValidation = LogsCheckChannelsValidation({ channels: log.channels ?? [], selectedChannel: targetId ?? (target as TextChannel)?.id ?? "", type: log?.channelsState ?? "enabled" })
        if (!channelValidation) return;

        let eventName: keyof LutexEvents = "logChannePermsUpdate"
        if (action === AuditLogEvent.ChannelUpdate) eventName = "logChannelUpdate"

        runtime.events.emitEvent(eventName, auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.MemberKick || action === AuditLogEvent.MemberBanAdd || action === AuditLogEvent.MemberBanRemove) {

        const logType = action === AuditLogEvent.MemberKick ? "member_kick" : action === AuditLogEvent.MemberBanAdd ? "member_ban_add" : action === AuditLogEvent.MemberBanRemove ? "member_ban_remove" : null
        if (logType === null) return;

        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: logType, enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logMemberKickingEvents", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.MemberPrune) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "member_prune", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logMemberPrune", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.MemberUpdate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "member_prune", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logMemberUpdate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.MemberRoleUpdate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "member_role_update", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logMemberRoleUpdate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.BotAdd) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "bot_add", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logBotAdd", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.RoleCreate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "role_create", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logRoleCreate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.RoleUpdate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "role_update", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logRoleUpdate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.RoleDelete) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "role_delete", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logRoleDelete", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.InviteCreate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "invite_create", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;


        let channelId = changes.find(item => item.key === 'channel_id')?.new
        if (channelId) {
            const channelValidation = LogsCheckChannelsValidation({ channels: log.channels ?? [], selectedChannel: channelId ?? (target as TextChannel)?.id ?? "", type: log?.channelsState ?? "enabled" })
            if (!channelValidation) return;
        }

        runtime.events.emitEvent("logInviteCreate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.InviteDelete) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "invite_delete", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        const selectedChannel = changes.find(item => item.key === 'channel_id')?.old
        const channelValidation = LogsCheckChannelsValidation({ channels: log.channels ?? [], selectedChannel: selectedChannel ?? "", type: log?.channelsState ?? "enabled" })
        if (!channelValidation) return;

        runtime.events.emitEvent("logInviteDelete", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.WebhookCreate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "webhook_create", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        const channelValidation = LogsCheckChannelsValidation({ channels: log.channels ?? [], selectedChannel: (target as Webhook)?.channelId ?? "", type: log?.channelsState ?? "enabled" })
        if (!channelValidation) return;

        runtime.events.emitEvent("logWebhookCreate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.WebhookUpdate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "webhook_update", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        const channelValidation = LogsCheckChannelsValidation({ channels: log.channels ?? [], selectedChannel: (target as Webhook)?.channelId ?? "", type: log?.channelsState ?? "enabled" })
        if (!channelValidation) return;

        runtime.events.emitEvent("logWebhookUpdate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.WebhookDelete) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "webhook_delete", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        const selectedChannel = changes.find(item => item.key === 'channel_id')?.old
        const channelValidation = LogsCheckChannelsValidation({ channels: log.channels ?? [], selectedChannel: selectedChannel ?? "", type: log?.channelsState ?? "enabled" })
        if (!channelValidation) return;

        runtime.events.emitEvent("logWebhookDelete", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.EmojiCreate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "emoji_create", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logEmojiCreate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.EmojiUpdate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "emoji_update", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logEmojiUpdate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.EmojiDelete) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "emoji_delete", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logEmojiDelete", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.MessageBulkDelete) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "message_bulk_delete", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;

        runtime.events.emitEvent("logBulkDelete", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.MessagePin) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "message_pin", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logMessagePin", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.MessageUnpin) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "message_unpin", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logMessagePin", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.StickerCreate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "sticker_create", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logStickerCreate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.StickerUpdate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "sticker_update", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logStickerUpdate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.StickerDelete) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "sticker_delete", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logStickerCreate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.ThreadCreate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "thread_create", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logThreadCreate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.ThreadUpdate) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "thread_update", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logThreadUpdate", auditLog, guild, channel, executor, log)
    }

    else if (action === AuditLogEvent.ThreadDelete) {
        let log = await AuditLogsSchema.findOne({ guildId: guild.id, type: "thread_delete", enabled: true })
        if (!log) return;
        if (!log?.channel) return;
        let channel = guild.channels.cache.get(log?.channel)
        if (!channel) return;
        let executor = null;
        try {
            if (executorId) {
                executor = await guild.members.fetch(executorId);
            }
        } catch { }

        const executorRoles = executor?.roles?.cache.map(role => role.id);

        const validation = LogsCheckRolesValidation({ roles: log.roles ?? [], memberRoles: executorRoles ?? [], type: log?.rolesState ?? "enabled" })
        if (!validation) return;
        runtime.events.emitEvent("logThreadCreate", auditLog, guild, channel, executor, log)
    }

}