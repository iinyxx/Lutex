import type { BotRuntime } from "@classes/custom/botRuntime";
import { ProtectionInterface } from "@schemas/lutex/server/server_protection.schema";
import { Channel, Guild, GuildAuditLogsEntry, GuildMember, TextChannel } from "discord.js";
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

export default async function guildUpdateProtectionController({ runtime,  settings, guild, member, target, lang, channel, Log }: Function) {
    const { punishment, limitTime, recover } = settings;
    const { changes } = Log;
    const oldName = changes.find((xc) => xc.key === "name")?.old ?? guild.name
    const icon = changes.find((xc) => xc.key === "icon_hash")?.old ?? guild.iconURL()
    const VanityChanged = changes.find((xc) => xc.key === "vanity_url_code")

    if(VanityChanged) VanityChangedHandler({ runtime, settings, guild, member, target, lang, channel, Log })

    let time = 0
    if (limitTime) {
        const [limitingNumber, limitingUnit] = limitTime.split("_");
        time = ms(`${limitingNumber}${limitingUnit}`)
    }
    let defaultContent = translate({ to: lang, key: "protection.global.usage.exceeded" }).split("[user]").join(`${member}`).split("[type]").join(oldName ? "guild_name" : icon ? "guild_icon" : "")

    const punished = await PunishUser(runtime, { member, punishment: punishment[0], time, reason: translate({ to: lang, key: `protection.${oldName ? "guild_name" : "guild_icon"}.reason` }) })

    defaultContent += `\n${punished === true ? ":white_check_mark:" : ":x:"} ${translate({ to: lang, key: "protection.global.usage.punished" }).split("[user]").join(`${member.user.globalName ?? member.user.username}`)}`

    if (recover && target) {
        try {
            await guild.setName(oldName)
            await guild.setIcon(icon)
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


async function VanityChangedHandler({ runtime,  settings, guild: _guild, member, target: _target, lang, channel, Log: _Log }: Function) {
    const { punishment, limitTime } = settings;

    let time = 0

    if (limitTime) {
        const [limitingNumber, limitingUnit] = limitTime.split("_");
        time = ms(`${limitingNumber}${limitingUnit}`)
    }
    let defaultContent = translate({ to: lang, key: "protection.global.usage.exceeded" }).split("[user]").join(`${member}`).split("[type]").join("vanity")

    const punished = await PunishUser(runtime, { member, punishment: punishment[0], time, reason: translate({ to: lang, key: "protection.vanity.reason" }) })

    defaultContent += `\n${punished === true ? ":white_check_mark:" : ":x:"} ${translate({ to: lang, key: "protection.global.usage.punished" }).split("[user]").join(`${member.user.globalName ?? member.user.username}`)}`

    if (channel) {
        return (channel as TextChannel).send({
            content: `> ` + defaultContent
        })
    }
    return;
}
