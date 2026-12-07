import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, EmbedBuilder, GuildMember, PermissionFlagsBits } from "discord.js";
import moment from 'moment';

export const runner = {
    config: {
        name: "user",
        description: "get some information about your or others account",
        type: 1,
        usages: ["/user", "/user [member]"],
        examples: ["/user @youseif"],
    },
    options: [
        {
            name: "user",
            description: "the user to view information",
            type: ApplicationCommandOptionType.User,
            required: false
        }
    ],
    category: "general",
    plugin: null,
    permissions: [],
    cooldown: "0s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client, guild, args, member: callerMember, language, deleteAfter, reply }: CommandContext) {
        if (!guild) return;
        try {
            const member = (await args.getMember("user")) ?? callerMember;
            if (!member) return;

            let user = member.user;

            user = await client.users.fetch(user.id, { force: true })

            const bannerURL = user.bannerURL({ size: 2048 });

            const avatarURL = user.avatarURL({ size: 2048 }) ?? user.defaultAvatarURL;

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

            const acknowledgements = {
                fetch: {
                    user(userInput: GuildMember) {
                        let result;

                        try {
                            if (userInput.permissions.has(PermissionFlagsBits.ViewChannel)) result = `${translate({ to: language, key: "commands.general.user.acknowledgements.member" })}`;
                            if (userInput.permissions.has(PermissionFlagsBits.KickMembers)) result = `${translate({ to: language, key: "commands.general.user.acknowledgements.moderator" })}`;
                            if (userInput.permissions.has(PermissionFlagsBits.ManageGuild)) result = `${translate({ to: language, key: "commands.general.user.acknowledgements.manager" })}`;
                            if (userInput.permissions.has(PermissionFlagsBits.Administrator)) result = `${translate({ to: language, key: "commands.general.user.acknowledgements.admin" })}`;
                            if (userInput.id === guild.ownerId) result = `${translate({ to: language, key: "commands.general.user.acknowledgements.owner" })}`;

                        } catch {
                            result = `${translate({ to: language, key: "commands.general.user.acknowledgements.member" })}`;
                        };

                        return result;
                    }
                }
            };

            const embed = new EmbedBuilder()
                .setAuthor({ name: user.username, url: `https://discord.com/users/${user.id}`, iconURL: avatarURL })
                .setImage(bannerURL ?? null)
                .setThumbnail(guild.iconURL({ size: 2048 }))
                .setColor(config.defaultEmbedColor)
                .setFields([
                    {
                        name: translate({ to: language, key: "commands.general.user.username" }),
                        value: user.username,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.user.globalname" }),
                        value: user?.globalName ?? user.username,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.user.id" }),
                        value: user?.id,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.user.roles" }),
                        value: member.roles.cache.size.toString() ?? "0",
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.user.nickname" }),
                        value: member?.nickname ?? user?.globalName ?? user.username,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.user.acknowledgements.title" }),
                        value: `${acknowledgements.fetch.user(member)}`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.user.joined_discord" }),
                        value: `<t:${Math.round(user.createdTimestamp / 1000)}:f>\n(${joinedAgoCalculator.fetch.user(member, "discord")})`,
                        inline: true
                    },
                    {
                        name: translate({ to: language, key: "commands.general.user.joined_server" }),
                        value: `<t:${Math.round((member.joinedTimestamp ?? Date.now()) / 1000)}:f>\n(${joinedAgoCalculator.fetch.user(member, "server")})`,
                        inline: true
                    },
                ]);

            const sentMessage = await reply({ embeds: [embed] });

            if (deleteAfter && sentMessage) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage.delete().catch(() => { });
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
