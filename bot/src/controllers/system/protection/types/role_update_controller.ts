import type { BotRuntime } from "@classes/custom/botRuntime";
import { ProtectionInterface } from "@schemas/lutex/server/server_protection.schema";
import { Channel, Guild, GuildAuditLogsEntry, GuildMember, PermissionsBitField, TextChannel } from "discord.js";
import PunishUser from "../punish_user";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";

interface Function {
    runtime: BotRuntime;
    settings: ProtectionInterface,
    guild: Guild,
    channel: Channel | undefined,
    member: GuildMember,
    target: string | null,
    lang: AvailableLanguages
    Log: GuildAuditLogsEntry
}

export default async function RoleUpdateProtectionController({ runtime,  settings, guild, member, target, lang, channel, Log }: Function) {
    const { changes } = Log;
    const permissions = changes.find((xc) => xc.key === "permissions")
    if (permissions && permissions.old && permissions.new) {
        const oldPermissions = new PermissionsBitField(BigInt(permissions.old));
        const newPermissions = new PermissionsBitField(BigInt(permissions.new));

        const addedAdminOrManageGuild =
            !oldPermissions.has("Administrator") && newPermissions.has("Administrator") ||
            !oldPermissions.has("ManageGuild") && newPermissions.has("ManageGuild");
        if (addedAdminOrManageGuild) return handleDangerousRole({ runtime, settings, guild, member, target, lang, channel, Log })
    }
    handleRoleUpdate({ runtime, settings, guild, member, target, lang, channel, Log })
}


async function handleDangerousRole({ runtime,  settings, guild, member, target, lang, channel, Log }: Function) {

    const { punishment, limitTime, recover } = settings;
    const { changes } = Log;

    const permissions = changes.find((xc) => xc.key === "permissions")

    let time = 0
    if (limitTime) {
        const [limitingNumber, limitingUnit] = limitTime.split("_");
        time = ms(`${limitingNumber}${limitingUnit}`)
    }
    let defaultContent = translate({ to: lang, key: "protection.global.usage.exceeded" }).split("[user]").join(`${member}`).split("[type]").join("dangerous_role")

    const punished = await PunishUser(runtime, { member, punishment: punishment[0], time, reason: translate({ to: lang, key: "protection.dangerous_role.reason" }) })

    defaultContent += `\n${punished === true ? ":white_check_mark:" : ":x:"} ${translate({ to: lang, key: "protection.global.usage.punished" }).split("[user]").join(`${member.user.globalName ?? member.user.username}`)}`

    if (recover && target) {
        try {
            const targetRole = guild.roles.cache.get(target)
            if (targetRole && permissions?.old) {
                await targetRole.setPermissions(BigInt(permissions.old))
                defaultContent += `\n:white_check_mark: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`
            } else defaultContent += `\n:x: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`
        } catch (err) {
            defaultContent += `\n:x: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`
        }
    }

    if (channel) {
        return (channel as TextChannel).send({
            content: `> ` + defaultContent
        })
    }
    return;
}


async function handleRoleUpdate({ runtime,  settings, guild, member, target, lang, channel, Log }: Function) {
    const { punishment, limitTime, recover } = settings;
    const { changes } = Log;
    let permissions = changes.find((xc) => xc.key === "permissions")

    let time = 0

    if (limitTime) {
        const [limitingNumber, limitingUnit] = limitTime.split("_");
        time = ms(`${limitingNumber}${limitingUnit}`)
    }
    let defaultContent = translate({ to: lang, key: "protection.global.usage.exceeded" }).split("[user]").join(`${member}`).split("[type]").join("role_update")

    const punished = await PunishUser(runtime, { member, punishment: punishment[0], time, reason: translate({ to: lang, key: "protection.role_update.reason" }) })

    defaultContent += `\n${punished === true ? ":white_check_mark:" : ":x:"} ${translate({ to: lang, key: "protection.global.usage.punished" }).split("[user]").join(`${member.user.globalName ?? member.user.username}`)}`

    if (recover && target) {
        try {
            const targetRole = guild.roles.cache.get(target)
            if (targetRole) {

                const hoist = changes.find((xc) => xc.key === "hoist")?.old || targetRole.hoist
                const color = changes.find((xc) => xc.key === "color")?.old || targetRole.color
                const name = changes.find((xc) => xc.key === "name")?.old || targetRole.name
                const newPermissions = BigInt(permissions?.old ?? 0) || targetRole.permissions?.bitfield
                const mentionable = changes.find((xc) => xc.key === "mentionable")?.old || targetRole.mentionable

                await targetRole.edit(
                    {
                        name: name,
                        hoist: hoist,
                        color: color,
                        permissions: newPermissions,
                        mentionable: mentionable,
                    }
                )
                defaultContent += `\n:white_check_mark: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`
            } else defaultContent += `\n:x: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`
        } catch (err) {
            defaultContent += `\n:x: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`
        }
    }

    if (channel) {
        return (channel as TextChannel).send({
            content: `> ` + defaultContent
        })
    }
    return;
}
