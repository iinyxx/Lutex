import type { BotRuntime } from "@classes/custom/botRuntime";
import sendEmbedToChannel from "@functions/discord/embeds/sendEmbed";
import translate, { TranslationKey } from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { IAuditLogsInformation } from "@schemas/lutex/server/server_logs.schema";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { Embed, GuildMember } from "discord.js";
import moment from "moment";

export default async function handleMembersAuditLogs(runtime: BotRuntime, member: GuildMember, settings: IAuditLogsInformation, type: "member_join" | "member_leave") {
    const { guild } = member;

    const channel = guild.channels.cache.get(settings.channel)
    if (!channel) return;

    const serverConfig = await ServersSchema.findOne({ serverId: guild.id });
    const lang = serverConfig?.language as AvailableLanguages ?? "en";

    const embedData: Partial<Embed> = {
        title: `**${translate({ to: lang, key: `audit-logs.list.${type}.title` as TranslationKey })}**`,
        timestamp: new Date().toISOString(),
        color: settings.color ? parseInt(settings.color.replace("#", ""), 16) : null,
        fields: [
            {
                name: translate({ to: lang, key: `audit-logs.actions.${type}.member` }),
                value: `${member}`,
                inline: true
            },
            {
                name: translate({ to: lang, key: `audit-logs.actions.${type}.display` }),
                value: `${member.user.displayName}`,
                inline: true
            },
            {
                name: translate({ to: lang, key: `audit-logs.actions.${type}.count` }),
                value: `#${guild.memberCount}`,
                inline: true
            },
            {
                name: translate({ to: lang, key: `audit-logs.actions.${type}.created_date` }),
                value: `<t:${Math.round(member.user.createdTimestamp / 1000)}:f>\n(${joinedAgoCalculator.fetch.user(member, "discord")})`,
                inline: true
            },
        ],
        footer: {
            text: translate({ to: lang, key: "audit-logs.title" }) + " - " + translate({ to: lang, key: `audit-logs.list.${type}.title` as TranslationKey }),
            iconURL: runtime.discord.user?.displayAvatarURL()
        },
        thumbnail: {
            url: member.displayAvatarURL({ size: 2048, extension: "webp" })
        },
        author: {
            name: guild.name,
            iconURL: guild.iconURL({ size: 2048, extension: "webp" })
        }
    }


    const data = {
        embed: embedData,
    };

    await sendEmbedToChannel(runtime, channel.id, data);
}

const joinedAgoCalculator = {
    fetch: {
        user(userInput: GuildMember, type: 'discord' | 'server'): string {
            if (!userInput) throw new ReferenceError('You didn\'t provided the user to calculate.');

            if (type === "discord") {
                const joinedDiscordTimestampInString = moment(userInput.user.createdAt).fromNow();

                return joinedDiscordTimestampInString.toString();
            } else if (type === "server") {
                const joinedServerTimestampInString = moment(userInput.joinedAt).fromNow();

                return joinedServerTimestampInString.toString();
            } else throw new ReferenceError('Invalid type. Use "discord" or "server" only.');
        }
    }
};
