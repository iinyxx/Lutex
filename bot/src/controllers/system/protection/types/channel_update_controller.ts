import type { BotRuntime } from "@classes/custom/botRuntime";
import { ProtectionInterface } from "@schemas/lutex/server/server_protection.schema";
import { Channel, Guild, GuildAuditLogsEntry, GuildMember, TextChannel, ChannelType, VoiceChannel } from "discord.js";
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

export default async function ChannelUpdateProtectionController({ runtime,  settings, guild, member, target, lang, channel, Log }: Function) {
    const { punishment, limitTime, recover } = settings;
    const { changes } = Log;

    let time = 0;

    if (limitTime) {
        const [limitingNumber, limitingUnit] = limitTime.split("_");
        time = ms(`${limitingNumber}${limitingUnit}`);
    }

    let defaultContent = translate({ to: lang, key: "protection.global.usage.exceeded" }).split("[user]").join(`${member}`).split("[type]").join("channel_update");

    const punished = await PunishUser(runtime, { member, punishment: punishment[0], time, reason: translate({ to: lang, key: "protection.channel_update.reason" }) });

    defaultContent += `\n${punished === true ? ":white_check_mark:" : ":x:"} ${translate({ to: lang, key: "protection.global.usage.punished" }).split("[user]").join(`${member.user.globalName ?? member.user.username}`)}`;

    if (recover && target) {
        try {
            const targetChannel = await guild.channels.cache.get(target);
            if (targetChannel) {
                let ratelimit = changes.find((xc) => xc.key === "rate_limit_per_user")?.old;
                let type: ChannelType.GuildText | ChannelType.GuildAnnouncement | undefined = changes.find((xc) => xc.key === "type")?.old as ChannelType.GuildText | ChannelType.GuildAnnouncement | undefined;
                if (type !== ChannelType.GuildText && type !== ChannelType.GuildAnnouncement) {
                    type = (targetChannel.type === ChannelType.GuildText || targetChannel.type === ChannelType.GuildAnnouncement) ? targetChannel.type : undefined;
                }
                let name = changes.find((xc) => xc.key === "name")?.old || targetChannel.name;
                let nsfw = false;
                let topic = undefined;
                let archive = undefined;

                if (targetChannel instanceof TextChannel) {
                    nsfw = changes.find((xc) => xc.key === "nsfw")?.old || targetChannel.nsfw;
                    topic = changes.find((xc) => xc.key === "topic")?.old || targetChannel.topic;
                    archive = changes.find((xc) => xc.key === "default_auto_archive_duration")?.old || targetChannel.defaultAutoArchiveDuration;
                }
                if (targetChannel instanceof TextChannel || targetChannel instanceof VoiceChannel) {
                    ratelimit = changes.find((xc) => xc.key === "rate_limit_per_user")?.old ?? targetChannel.rateLimitPerUser ?? undefined;
                }

                if (typeof type === "string" && (type === ChannelType.GuildText || type === ChannelType.GuildAnnouncement)) {
                    type = type as ChannelType.GuildText | ChannelType.GuildAnnouncement;
                }

                await targetChannel.edit({
                    name: name,
                    rateLimitPerUser: ratelimit,
                    type: type,
                    nsfw: nsfw,
                    topic: topic,
                    defaultAutoArchiveDuration: archive,
                });

                defaultContent += `\n:white_check_mark: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`;
            } else {
                defaultContent += `\n:x: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`;
            }
        } catch (err) {
            defaultContent += `\n:x: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`;
        }
    }

    if (channel) {
        return (channel as TextChannel).send({
            content: `> ` + defaultContent
        });
    }
    return;
}
