import "@config";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, DiscordAPIError, PermissionFlagsBits, GuildMember, Message } from "discord.js";

export const runner = {
    config: {
        name: "timeout",
        description: "Timeouts a member in this server",
        type: 1,
        usages: ["/timeout [member] [time]", "/timeout [member] [time] [reason]"],
        examples: ["/timeout @.inyxx 10d", "/timeout @.inyxx 10d Not using Lutex"],
    },
    options: [
        {
            name: "user",
            description: "the user to timeout in the server",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "time",
            description: "the time of the timeout",
            type: ApplicationCommandOptionType.String,
            required: true
        },
        {
            name: "reason",
            description: "the reason of the timeout",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client: _client, language, deleteAfter, args, reply, guild, member, channel: _channel }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {

            let sentMessage: Message | null = null;

            (async () => {

                const time = (ms(args.getString("time") ?? "")) ?? null;

                let reason = args.getString("reason");
                if (typeof reason === "string" && reason.length === 0) reason = null


                const target = await args.getMember("user") ?? member;
                if (!(target instanceof GuildMember) || !member) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.timeout.no_target" })
                    });
                    return;
                }

                if ((guild.members.me?.roles.highest.position ?? 0) <= target.roles.highest.position || !target.kickable) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.timeout.self_invalid_permissions" })
                    });
                    return;
                }

                if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.timeout.invalid_permissions" })
                    });
                    return;
                }

                if (time > ms("28d")) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.timeout.long_time" })
                    });
                    return;
                }

                if (!time || time === 0) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.timeout.long_time" })
                    });
                    return;
                }

                await target.timeout(time, (reason ?? translate({ to: language, key: "commands.moderation.timeout.no_reason" })) as string);

                sentMessage = reply({
                    content: ":no_entry_sign: " + translate({ to: language, key: "commands.moderation.timeout.timed_out" }).split("[user]").join(`**@${target.user.username}**`).split("[reason]").join((reason ?? translate({ to: language, key: "commands.moderation.timeout.no_reason" }) ?? "No reason provided") as string)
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
