import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import MutedUsersModel from "@schemas/lutex/server/actions/muted_members.schema";
import { ApplicationCommandOptionType, DiscordAPIError, PermissionFlagsBits, GuildMember, Message } from "discord.js";

export const runner = {
    config: {
        name: "voice-unmute",
        description: "Unmutes a member in voice channel",
        type: 1,
        usages: ["/voice-unmute [member]"],
        examples: ["/voice-unmute @.inyxx"],
    },
    options: [
        {
            name: "user",
            description: "the user to unmute in the channel",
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
    run: async function ({ moderation, language, deleteAfter, args, reply, guild, member, channel: _channel }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {
            let sentMessage: Message | null = null;

            (async () => {
                const target = await args.getMember("user");

                if (!(target instanceof GuildMember) || !member) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.voice-unmute.no_target" })
                    });
                    return;
                }

                if (member.user.id === target.user.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.voice-unmute.self_unmute" })
                    });
                    return;
                }

                if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.voice-unmute.invalid_permissions" }).split("[user]").join(`**${member.user.globalName ?? member.user.username}**`)
                    });
                    return;
                }

                const VcMembers = target.voice.channel?.members
                const VCId = target.voice.channelId

                if (!VcMembers) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.voice-unmute.no_vc" }).split("[user]").join(`${target.user.globalName ?? target.user.username}`)
                    });
                    return;
                }

                try {
                    await target.voice.setMute(false)
                    try {
                        const guildMember = await guild.members.fetch(member)
                        if (guildMember) {
                            await guildMember.voice.setMute(false)
                        }
                        await MutedUsersModel.findOneAndDelete({ guildId: guild.id, user: member.id, type: "voice" });
                        moderation.removeMute(guild.id, member.id);
                    } catch { }
                } catch {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.voice-unmute.failed" })
                    });
                    return;
                }

                sentMessage = reply({
                    content: translate({ to: language, key: "commands.moderation.voice-unmute.unmuted" }).split("[user]").join(`${target}`).split("[channel]").join(`<#${VCId}>`)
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