import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import memberVoiceMuteHandler from "@controllers/utilities/member_voice_mute.handler";
import { ApplicationCommandOptionType, DiscordAPIError, PermissionFlagsBits, GuildMember, Message } from "discord.js";

export const runner = {
    config: {
        name: "voice-mute",
        description: "Mute a member from voice channel",
        type: 1,
        usages: ["/voice-mute [member]", "/voice-mute [member] [time]", "/voice-mute [member] [reason]", "/voice-mute [member] [time] [reason]"],
        examples: ["/voice-mute @.inyxx", "/voice-mute @.inyxx 10m", "/voice-mute @.inyxx Speaking too much", "/voice-mute @.inyxx 10m Being too loud"],
    },
    options: [
        {
            name: "user",
            description: "the user to mute",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "time",
            description: "the time selected to unmute user after",
            type: ApplicationCommandOptionType.String,
            required: false
        },
        {
            name: "reason",
            description: "the reason of the mute",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.MuteMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ runtime, client: _client, language, deleteAfter, args, reply, guild, member, channel: _channel }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {
            let sentMessage: Message | null = null;

            (async () => {

                const time = (ms(args.getString("time") ?? "")) ?? null;

                let reason = args.getString("reason");
                if (!reason || reason.toString().length === 0) reason = translate({ to: language, key: "commands.moderation.mute.no_reason" })

                const target = await args.getMember("user");
                if (!(target instanceof GuildMember) || !member) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.mute.no_target" })
                    });
                    return;
                }

                if (member.user.id === target.user.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.mute.self_mute" })
                    });
                    return;
                }

                if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.voice-mute.invalid_permissions" }).split("[user]").join(`**${member.user.globalName ?? member.user.username}**`)
                    });
                    return;
                }

                const VcMembers = target.voice.channel?.members
                const VCId = target.voice.channelId

                if (!VcMembers) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.voice-mute.no_vc" }).split("[user]").join(`${target.user.globalName ?? target.user.username}`)
                    });
                    return;
                }

                const muted = await memberVoiceMuteHandler(runtime, {
                    member: target,
                    muteTime: time === 0 ? null : time,
                    reason: `${reason && typeof reason === 'string' && reason.length > 0 ? reason : translate({ to: language, key: "commands.moderation.mute.no_reason" })}`,
                    by: member.user.id
                })

                if (!muted.success) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.voice-mute.failed" })
                    });
                    return;
                }

                sentMessage = reply({
                    content: translate({ to: language, key: "commands.moderation.voice-mute.muted" }).split("[user]").join(`${target}`).split("[channel]").join(`<#${VCId}>`)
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
