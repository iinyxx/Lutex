import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import memberMuteHandler from "@controllers/utilities/member_mute.handler";
import { ApplicationCommandOptionType, DiscordAPIError, PermissionFlagsBits, GuildMember, Message } from "discord.js";

export const runner = {
    config: {
        name: "mute",
        description: "Mutes a member in this server",
        type: 1,
        usages: ["/mute [member]", "/mute [member] [time]", "/mute [member] [reason]", "/mute [member] [time] [reason]"],
        examples: ["/mute @.inyxx", "/mute @.inyxx 10m", "/mute @.inyxx Not using Lutex", "/mute @.inyxx 10m Not using Lutex"],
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
                if (typeof reason === "string" && reason.length === 0) reason = null

                const target = await args.getMember("user");
                if (!(target instanceof GuildMember) || !target) {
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

                if ((guild.members.me?.roles.highest.position ?? 0) <= target.roles.highest.position || !target.kickable) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.mute.self_invalid_permissions" })
                    });
                    return;
                }

                if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.mute.invalid_permissions" })
                    });
                    return;
                }

                const muted = await memberMuteHandler(runtime, {
                    member: target,
                    muteTime: time === 0 ? null : time,
                    reason: `${reason && typeof reason === 'string' && reason.length > 0 ? reason : translate({ to: language, key: "commands.moderation.mute.no_reason" })}`,
                    by: member.user.id
                });

                if (!muted.success) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.mute.failed" })
                    });
                    return;
                }

                sentMessage = reply({
                    content: ":no_entry_sign: " + translate({ to: language, key: "commands.moderation.mute.muted" }).split("[user]").join(`**@${target.user.username}**`).split("[reason]").join((reason ?? translate({ to: language, key: "commands.moderation.mute.no_reason" }) ?? "No reason provided") as string)
                });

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
