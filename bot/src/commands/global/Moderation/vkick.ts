import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, PermissionFlagsBits, GuildMember, Message, DiscordAPIError } from "discord.js";

export const runner = {
    config: {
        name: "vkick",
        description: "Kick a member from voice channel",
        type: 1,
        usages: ["/vkick [member]"],
        examples: ["/vkick @.inyxx"],
    },
    options: [
        {
            name: "user",
            description: "the user to kick from the channel",
            type: ApplicationCommandOptionType.User,
            required: true
        },
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.MuteMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client: _client, guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {
            let sentMessage: Message | null = null;

            (async () => {
                const target = await args.getMember("user");

                if (!(target instanceof GuildMember) || !member) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.vkick.no_target" })
                    });
                    return;
                }

                if (member.user.id === target.user.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.vkick.self_kick" })
                    });
                    return;
                }

                if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.vkick.invalid_permissions" }).split("[user]").join(`**${member.user.globalName ?? member.user.username}**`)
                    });
                    return;
                }

                const VcMembers = target.voice.channel?.members
                const VCId = target.voice.channelId

                if (!VcMembers) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.vkick.no_vc" }).split("[user]").join(`${target.user.globalName ?? target.user.username}`)
                    });
                    return;
                }

                try {
                    await target.voice.setChannel(null)
                } catch {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.vkick.failed" })
                    });
                    return;
                }

                sentMessage = reply({
                    content: translate({ to: language, key: "commands.moderation.vkick.kicked" }).split("[user]").join(`${target}`).split("[channel]").join(`<#${VCId}>`)
                });
                return;
            })()

            if (deleteAfter) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage.delete().catch((_err: DiscordAPIError) => { });
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err)
        }
    }
} as GlobalCommandsConfig