import "@functions/discord/commands/getChannel";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, DiscordAPIError, PermissionFlagsBits, GuildMember, Message, ChannelType } from "discord.js";

export const runner = {
    config: {
        name: "move",
        description: "Move a user to another voice channel",
        type: 1,
        usages: ["/move [member]", "/move [member] [channel]"],
        examples: ["/move @.inyxx", "/move @.inyxx #applications"],
    },
    options: [
        {
            name: "user",
            description: "the user to move",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "channel",
            description: "The channel to move the user to",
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


            (async () => {
                const target = await args.getMember("user");
                if (!(target instanceof GuildMember) || !target) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move.no_target" })
                    });
                    return;
                }

                let channel = await args.getChannel("channel", ChannelType.GuildVoice);
                if (channel && channel.type !== ChannelType.GuildVoice) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move.wrong_type" })
                    });
                    return;
                }
                if (!channel) channel = member.voice.channel
                if (!channel) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move.no_channel" })
                    });
                    return;
                }

                const targetVC = target.voice.channel
                if (!targetVC) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move.no_vc" }).split("[user]").join(`${target.user.globalName ?? target.user.username}`)
                    });
                    return;
                }

                if (targetVC.id === channel.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move.sameChannel" }).split("[user]").join(`${target.user.globalName ?? target.user.username}`).split("[channel]").join(`${channel}`)
                    });
                    return;
                }

                try {
                    await target.voice.setChannel(channel.id)
                } catch (err) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.move.failed" }).split("[user]").join(`${target.user.globalName ?? target.user.username}`).split("[channel]").join(`${channel}`)
                    });
                    return;
                }

                sentMessage = reply({
                    content: translate({ to: language, key: "commands.moderation.move.moved" }).split("[user]").join(`${target.user.globalName ?? target.user.username}`).split("[channel]").join(`${channel}`)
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
