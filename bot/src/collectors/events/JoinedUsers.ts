import type { BotRuntime } from "@classes/custom/botRuntime";
import handleMembersAuditLogs from "@controllers/system/logs/joined_members.logs";
import ms from "@functions/javascript/time_functions/ms";
import AuditLogsSchema from "@schemas/lutex/server/server_logs.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import AntiRaidModel from "@schemas/lutex/server/server_raid.schema";

import { GuildMember } from "discord.js";

export async function checkForWelcomer(runtime: BotRuntime, { member }: { member: GuildMember }) {
    const { guild } = member;

    const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "welcomer", enabled: true })
    if (!pluginEnabled) return;

    runtime.events.emitEvent("Welcomer", member)
}

export async function checkForAutoRoles(runtime: BotRuntime, { member }: { member: GuildMember }) {
    const { guild } = member

    const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "autoroles", enabled: true })
    if (!pluginEnabled) return;

    runtime.events.emitEvent("autoRole", member)
}

export async function checkForAntiRaid(runtime: BotRuntime, { member }: { member: GuildMember }) {
    const { guild } = member

    const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "antiraid", enabled: true })
    if (!pluginEnabled) return;

    const serverRaid = await AntiRaidModel.findOne({ guildId: guild.id, "joinSpam.enabled": true })
    if (!serverRaid) return;


    const memberMaxDate = serverRaid.joinSpam.settings.accountAge.enabled ? ms(`${serverRaid.joinSpam.settings.accountAge.date.split("_").join("")}`) : null

    if (memberMaxDate) {
        if (member.user.createdTimestamp > memberMaxDate) return;
    }

    const user = {
        id: member.id,
        date: Date.now()
    }
    runtime.services.antiJoinsRaid.addUser(user, guild.id)
    runtime.services.antiJoinsRaid.checkRaiding(guild.id, serverRaid.joinSpam.settings.noUsers, serverRaid.joinSpam.settings.time)
}


export default async function checkForAuditLogs(runtime: BotRuntime, { member, type }: { member: GuildMember, type: "member_join" | "member_leave" }) {
    const { guild } = member;

    const guildPlugin = await PluginsSchema.findOne({ guildId: guild.id, enabled: true, name: "auditlogs" })
    if (!guildPlugin) return;

    const logsPlan = await AuditLogsSchema.findOne({ guildId: guild.id, enabled: true, type: type })
    if (!logsPlan) return;


    handleMembersAuditLogs(runtime, member, logsPlan, type)
}
