import { JoinsData } from "@classes/system/AntiRaid/antiraid.joins.class";
import { IGoodbyeInformation } from "@schemas/lutex/server/server_goodbye.schema";
import { IAuditLogsInformation } from "@schemas/lutex/server/server_logs.schema";
import { AntiRaidInterface } from "@schemas/lutex/server/server_raid.schema";
import { Channel, Guild, GuildAuditLogsEntry, GuildMember, Message, PartialUser, User } from "discord.js";
import type { BotRuntime } from "@classes/custom/botRuntime";


export interface VCLogs {
    channel: Channel,
    user: GuildMember,
    executorId: string,
}

export interface VcSwitchLogs {
    oldChannel: Channel | null,
    newChannel: Channel,
    user: GuildMember,
    executor: User | PartialUser | null,
}

export default interface LutexEvents {
    autoRole: [GuildMember];

    logGuildUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logChannelCreate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logChannelUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logChannelDelete: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logChannePermsUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logMemberKickingEvents: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logMemberPrune: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logMemberUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logMemberRoleUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logVcJoin: [VCLogs, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logVcLeave: [VCLogs, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logVcSwitch: [VcSwitchLogs, Guild, Channel, User | PartialUser | null, IAuditLogsInformation]
    logBotAdd: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logRoleCreate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logRoleUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logRoleDelete: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logInviteCreate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logInviteDelete: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logWebhookCreate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logWebhookUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logWebhookDelete: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logEmojiCreate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logEmojiUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logEmojiDelete: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logMessageDelete: [Message, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logBulkDelete: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logMessagePin: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logMessageUnpin: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logStickerCreate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logStickerUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logStickerDelete: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logThreadCreate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logThreadUpdate: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]
    logThreadDelete: [GuildAuditLogsEntry, Guild, Channel, GuildMember | null, IAuditLogsInformation]

    JoinRaidActivated: [string, JoinsData[]]
    JoinRaidDeactivated: [string, GuildMember[], number, AntiRaidInterface, Guild, number]
    MessageRaidActivated: [string, string, JoinsData[]]
    MessageRaidDeactivated: [string, GuildMember[], number, AntiRaidInterface, Guild, number, Channel]

    GuildMemberUnban: [string, string]
    guildMemberUnmute: [string, string, "text" | "voice"]

    VoiceXpUpdate: [];

    Welcomer: [GuildMember],
    Goodbye: [GuildMember, IGoodbyeInformation]
}

interface LutexEventsConfig {
    event: keyof LutexEvents;
    target: "internal";
    run: (runtime: BotRuntime, ...args: any[]) => unknown;
}
export { LutexEventsConfig }
