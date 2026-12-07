import "@config";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ProtectionUsageModel from "@schemas/lutex/server/protection_usage.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ProtectionModel from "@schemas/lutex/server/server_protection.schema";
import KickProtectionController from "@controllers/system/protection/types/kick_controller";
import { ApplicationCommandOptionType, PermissionFlagsBits, GuildMember, Message, TextChannel, DiscordAPIError } from "discord.js";

export const runner = {
    config: {
        name: "kick",
        description: "Kicks a member from this server",
        type: 1,
        usages: ["/kick [member]", "/kick [member] [reason]"],
        examples: ["/kick @.inyxx","/kick @.inyxx Not using Lutex"],
    },
    options: [
        {
            name: "user",
            description: "the user to kick from the server",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "reason",
            description: "the reason of the kick",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.KickMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ runtime, client, guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {
            let sentMessage: Message | null = null;

            (async () => {
                let reason = args.getString("reason");
                if (!reason || reason.toString().length === 0) reason = translate({ to: language, key: "commands.moderation.kick.no_reason" })

                const target = await args.getMember("user");

                if (!(target instanceof GuildMember) || !target) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.kick.no_target" })
                    });
                    return;
                }

                if ((guild.members.me?.roles.highest.position ?? 0) <= target.roles.highest.position || !target.kickable) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.kick.self_invalid_permissions" })
                    });
                    return;
                }

                if (target.roles.highest.position >= member.roles.highest.position) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.kick.invalid_permissions" })
                    });
                    return;
                }

                await target.kick((reason ?? translate({ to: language, key: "commands.moderation.kick.no_reason" }) ?? "No reason provided") as string);

                sentMessage = reply({
                    content: ":leg_tone1: " + translate({ to: language, key: "commands.moderation.kick.kicked" }).split("[user]").join(`**@${target.user.username}**`).split("[reason]").join((reason ?? translate({ to: language, key: "commands.moderation.kick.no_reason" }) ?? "No reason provided") as string)
                });

                const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "protection", enabled: true });
                if (!pluginEnabled) return;


                if (member.id === guild.ownerId || member.roles.highest.position > (guild.members.me?.roles.highest.position ?? 0) || client.user?.id === member.id) return;

                const executorRoles = member.roles.cache.map(role => role.id);

                const ProtectionSchema = await ProtectionModel.findOne({ guildId: guild.id, type: "kick", enabled: true });
                if (!ProtectionSchema) return;

                const hasWhitelistRole = executorRoles.some(role => ProtectionSchema.whitelist.includes(role));
                if (hasWhitelistRole) return;

                let userUsage = await ProtectionUsageModel.find({ guildId: guild.id, user: member.user.id, type: "kick" });
                const createdUsage = await ProtectionUsageModel.create({
                    guildId: guild.id,
                    user: member.user.id,
                    type: "kick"
                });
                userUsage.push(createdUsage);

                const [limitingNumber, limitingUnit] = ProtectionSchema.limitTime.split("_");
                const timeBeforeDate = Date.now() - ms(`${limitingNumber}${limitingUnit}`);
                if (ProtectionSchema.limiting) {
                    userUsage = userUsage.filter(usage => usage.date >= timeBeforeDate);
                }


                const logChannel = guild.channels.cache.get(ProtectionSchema.channel);
                if (ProtectionSchema.limit > userUsage.length) {
                    if (!logChannel) return;

                    try {
                        (logChannel as TextChannel).send({
                            content: `> ` + translate({
                                to: language,
                                key: `protection.global.usage.still`
                            })
                                .replace("[user]", `${member}`)
                                .replace("[type]", "kick")
                                .replace("[limit]", `${userUsage.length}`)
                                .replace("[usage]", (`${ProtectionSchema.limit - userUsage.length}`))
                        });
                    } catch (err) { console.log(err) }
                    return;
                }
                await KickProtectionController({ runtime, settings: ProtectionSchema, guild, member: member, target: target.id, lang: language, channel: logChannel });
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
