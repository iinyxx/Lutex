import type { BotRuntime } from "@classes/custom/botRuntime";
import { ProtectionInterface } from "@schemas/lutex/server/server_protection.schema";
import { Channel, Guild, GuildAuditLogsEntry, GuildMember, PermissionsBitField, Role, TextChannel } from "discord.js";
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
    lang: AvailableLanguages,
    Log: GuildAuditLogsEntry
}

export default async function MemberDangerousProtectionController({ runtime,  settings, guild, member, target, lang, channel, Log }: Function) {
    const { punishment, limitTime, recover } = settings;
    const { changes } = Log;
    let addedRoles = changes.find((ccb) => ccb.key === "$add");
    if (!addedRoles || !addedRoles.new) return;
    const roles: Role[] = [];
    await Promise.all(
        addedRoles.new.map(async (role) => {
            let cb = guild.roles.cache.get(role.id);
            try {
                if (!cb) cb = await guild.roles.fetch(role.id) ?? undefined;
            } catch (err) { }
            if (cb) {
                roles.push(cb);
            }
        })
    );
    const dangerousRoles = roles.filter((role) => new PermissionsBitField(`${role.permissions.bitfield}`).has("Administrator") || new PermissionsBitField(`${role.permissions.bitfield}`).has("ManageGuild"))


    let time = 0

    if (limitTime) {
        const [limitingNumber, limitingUnit] = limitTime.split("_");
        time = ms(`${limitingNumber}${limitingUnit}`)
    }
    let defaultContent = translate({ to: lang, key: "protection.global.usage.exceeded" }).split("[user]").join(`${member}`).split("[type]").join("member_dangerous")

    const punished = await PunishUser(runtime, { member, punishment: punishment[0], time, reason: translate({ to: lang, key: "protection.member_dangerous.reason" }) })

    defaultContent += `\n${punished === true ? ":white_check_mark:" : ":x:"} ${translate({ to: lang, key: "protection.global.usage.punished" }).split("[user]").join(`${member.user.globalName ?? member.user.username}`)}`

    if (recover && target) {
        try {
            await member.roles.remove(dangerousRoles.map((role) => role.id))
            defaultContent += `\n:white_check_mark: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`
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