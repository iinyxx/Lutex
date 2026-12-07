import type { BotRuntime } from "@classes/custom/botRuntime";
import { ProtectionInterface } from "@schemas/lutex/server/server_protection.schema";
import { Channel, ChannelType, Guild, GuildAuditLogsEntry, GuildMember, OverwriteResolvable, TextChannel } from "discord.js";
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

export default async function ChannelDeleteProtectionController({ runtime,  settings, guild, member, target, lang, channel, Log }: Function) {
    const { punishment, limitTime, recover } = settings;
    const { changes } = Log;

    let time = 0

    if (limitTime) {
        const [limitingNumber, limitingUnit] = limitTime.split("_");
        time = ms(`${limitingNumber}${limitingUnit}`)
    }
    let defaultContent = translate({ to: lang, key: "protection.global.usage.exceeded" }).split("[user]").join(`${member}`).split("[type]").join("channel_delete")

    const punished = await PunishUser(runtime, { member, punishment: punishment[0], time, reason: translate({ to: lang, key: "protection.channel_delete.reason" }) })

    defaultContent += `\n${punished === true ? ":white_check_mark:" : ":x:"} ${translate({ to: lang, key: "protection.global.usage.punished" }).split("[user]").join(`${member.user.globalName ?? member.user.username}`)}`

    if (recover && target) {
        try {
            const rateLimitStr = changes.find((xc) => xc.key === "rate_limit_per_user")?.old ?? "0";
            const ratelimit = parseInt(`${rateLimitStr}`, 10);
            let type = changes.find((xc) => xc.key === "type")?.old;

            if (
                type !== ChannelType.GuildText &&
                type !== ChannelType.GuildVoice &&
                type !== ChannelType.GuildCategory &&
                type !== ChannelType.GuildAnnouncement &&
                type !== ChannelType.GuildStageVoice &&
                type !== ChannelType.GuildForum &&
                type !== ChannelType.GuildMedia
            ) {
                type = ChannelType.GuildText;
            }

            const name = changes.find((xc) => xc.key === "name")?.old ?? "default-channel-name";
            const permissions = changes.find((xc) => xc.key === "permission_overwrites")?.old as OverwriteResolvable[] | undefined;
            const nsfwChange = changes.find((xc) => xc.key === "nsfw")?.old;
            const topic = changes.find((xc) => xc.key === "topic")?.old ?? undefined;

            await guild.channels.create({
                name,
                rateLimitPerUser: ratelimit,
                type,
                permissionOverwrites: permissions,
                nsfw: nsfwChange,
                topic,
            });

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