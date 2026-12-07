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
function isMessagePinExtra(extra: any): extra is { channel: TextChannel; messageId: string } {
    return extra && extra.channel && extra.messageId;
}
export default async function MessageUnPinProtectionController({ runtime,  settings, guild: _guild, member, target, lang, channel, Log }: Function) {
    const { punishment, limitTime, recover } = settings;
    const { extra } = Log;

    let time = 0;

    if (limitTime) {
        const [limitingNumber, limitingUnit] = limitTime.split("_");
        time = ms(`${limitingNumber}${limitingUnit}`);
    }

    let defaultContent = translate({ to: lang, key: "protection.global.usage.exceeded" })
        .split("[user]").join(`${member}`)
        .split("[type]").join("message_unpin");

    const punished = await PunishUser(runtime, { member, punishment: punishment[0], time, reason: translate({ to: lang, key: "protection.message_unpin.reason" }) });

    defaultContent += `\n${punished === true ? ":white_check_mark:" : ":x:"} ${translate({ to: lang, key: "protection.global.usage.punished" }).split("[user]").join(`${member.user.globalName ?? member.user.username}`)}`;

    if (recover && target) {
        try {
            if (extra && isMessagePinExtra(extra)) {
                let message = await extra.channel.messages.fetch(extra.messageId);
                await message.unpin();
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