import "@functions/discord/commands/getChannel";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { DiscordAPIError, PermissionFlagsBits, Message, ApplicationCommandOptionType, ChannelType, GuildMember, VoiceChannel } from "discord.js";

export const runner = {
    config: {
        name: "move_all",
        description: "Move all members to a different voice channel",
        type: 1,
        usages: ["/move_all [to]", "/move_all [to] [from]"],
        examples: ["/move_all #meeting", "/move_all #meeting #global"],
    },
    options: [
        {
            name: "to",
            description: "The channel to move members to",
            type: ApplicationCommandOptionType.Channel,
            required: true
        },
        {
            name: "from",
            description: "The channel to move members from",
            type: ApplicationCommandOptionType.Channel,
            required: false
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.MoveMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client: _client, language, deleteAfter, args, reply, guild, member, channel: _channel }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {
            let sentMessage: Message | null = null;
            if (!member?.user) return;
            (async () => {

                let from = await args.getChannel("from", ChannelType.GuildVoice);
                if (from && from.type !== ChannelType.GuildVoice) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move_all.wrong_type" })
                    });
                    return;
                }

                if (!member) return;
                if (!from) from = member.voice.channel
                if (!from) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move_all.no_from" })
                    });
                    return;
                }

                let to = await args.getChannel("to", ChannelType.GuildVoice);
                if (to && to.type !== ChannelType.GuildVoice) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move_all.wrong_type" })
                    });
                    return;
                }
                if (!to) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move_all.no_to" })
                    });
                    return;
                }

                if (to.id === from.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move_all.sameChannel" })
                    });
                    return;
                }

                let moved = 0
                let failed = 0

                const fromMembers = (from as VoiceChannel).members;
                const movePromises = fromMembers.map(async (member) => {
                    try {
                        await member.voice.setChannel(to.id);
                        moved += 1;
                    } catch (err) {
                        failed += 1;
                    }
                });

                await Promise.all(movePromises);

                sentMessage = reply({
                    content: translate({ to: language, key: "commands.moderation.move_all.moved" }).split("[channel]").join(`<#${to.id}>`).split("[success]").join(moved.toString()).split("[fails]").join(failed.toString())
                });
                return;

            })();

            if (deleteAfter) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage.delete().catch((_err: DiscordAPIError) => { });
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;