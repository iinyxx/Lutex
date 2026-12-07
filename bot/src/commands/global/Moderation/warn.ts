import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerWarningsModel from "@schemas/lutex/server/actions/warnings.schema";
import { DiscordAPIError, PermissionFlagsBits, Message, ApplicationCommandOptionType, GuildMember, EmbedBuilder } from "discord.js";

export const runner = {
    config: {
        name: "warn",
        description: "Warns a member",
        type: 1,
        usages: ["/warn [member] [reason]"],
        examples: ["/warn @.inyxx Not using Lutex"],
    },
    options: [
        {
            name: "member",
            description: "The user who is not following the rules",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "reason",
            description: "The reason of the warn",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: "1s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client: _client, language, deleteAfter, args, reply, guild, member, channel: _channel }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {
            let sentMessage: Message | null = null;

            (async () => {

                const target = await args.getMember("member") ?? null;
                if (!(target instanceof GuildMember) || !member) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.warn.no_target" })
                    });
                    return;
                }

                if (target.user.id === member.user.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.warn.self_warn" })
                    });
                    return;
                }

                if (target.user.bot) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.warn.bots" })
                    });
                    return;
                }

                let reason = args.getString("reason");
                if (!reason || reason.toString().length === 0) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.warn.no_reason" })
                    });
                    return;
                }
                if (reason && typeof reason === "string" && reason.length > 100) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.warn.reason_too_long" })
                    });
                    return;
                }

                if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.warn.invalid_permissions" }).split("[user]").join(`${target}`)
                    });
                    return;
                }

                const embed = new EmbedBuilder()
                    .setColor(config.defaultEmbedColor)
                    .setTitle(translate({ to: language, key: "commands.moderation.warn.title" }) + " :no_entry:")
                    .setAuthor({
                        iconURL: member.displayAvatarURL({ size: 2048 }) ?? null,
                        name: member.user.globalName ?? member.user.username,
                        url: `https://discord.com/users/${member.id}`
                    })
                    .addFields([
                        {
                            name: translate({ to: language, key: "commands.moderation.warn.by" }),
                            value: `${member}`,
                            inline: true
                        },
                        {
                            name: translate({ to: language, key: "commands.moderation.warn.date" }),
                            value: `<t:${Math.floor(Date.now() / 1000)}>`,
                            inline: true
                        },
                        {
                            name: translate({ to: language, key: "commands.moderation.warn.reason" }),
                            value: `${reason}`,
                            inline: false
                        }
                    ])
                    .setThumbnail(guild.iconURL({ size: 2048 }))
                    .setTimestamp();

                await ServerWarningsModel.create({
                    from: member.id,
                    to: target.id,
                    reason: String(reason),
                    guild: guild.id
                })


                try {
                    const targetDM = await target.createDM(true).catch(() => { })
                    if (targetDM) await targetDM.send({ embeds: [embed], content: translate({ to: language, key: "commands.moderation.warn.content" }).split("[user]").join(`${target}`) }).catch(() => { })
                } catch (err) { }

                sentMessage = reply({
                    content: translate({ to: language, key: "commands.moderation.warn.warned" }).split("[user]").join(`${target}`)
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
