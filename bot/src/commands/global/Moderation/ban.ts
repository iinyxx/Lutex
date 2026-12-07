import "@config";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ProtectionUsageModel from "@schemas/lutex/server/protection_usage.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ProtectionModel from "@schemas/lutex/server/server_protection.schema";
import BanProtectionController from "@controllers/system/protection/types/BanProtection_controller";
import { BanUser } from "@controllers/utilities/member_ban.handler";
import { ApplicationCommandOptionType, PermissionFlagsBits, GuildMember, Message, TextChannel, DiscordAPIError } from "discord.js";

export const runner = {
    config: {
        name: "ban",
        description: "Bans a member from this server",
        type: 1,
        usages: ["/ban [member]", "/ban [member] [time]", "/ban [member] [reason]", "/ban [member] [time] [reason]"],
        examples: ["/ban @youseif", "/ban @youseif 10mo", "/ban @youseif Not following the rules", "/ban @youseif 1mo Not respecting members"],
    },
    options: [
        {
            name: "member",
            description: "the user to ban from the server",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "time",
            description: "the time selected to unban user after",
            type: ApplicationCommandOptionType.String,
            required: false
        },
        {
            name: "reason",
            description: "the reason of the ban",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.BanMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ runtime, client, guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {
            let sentMessage: Message | null = null;

            (async () => {

                const rawTime = args.getString("time");
                const time = rawTime ? ms(rawTime) ?? null : null;
                let reason = args.getString("reason");

                if (!reason || (reason?.toString().length ?? 0) === 0) reason = translate({ to: language, key: "commands.moderation.ban.no_reason" })

                const target = await args.getMember("member");
                if (!(target instanceof GuildMember) || !target) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.ban.no_target" })
                    });
                    return;
                }

                if ((guild.members.me?.roles.highest.position ?? 0) <= target.roles.highest.position || !target.kickable) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.ban.self_invalid_permissions" })
                    });
                    return;
                }

                if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.ban.invalid_permissions" })
                    });
                    return;
                }

                if (time) {
                    await BanUser(runtime, {
                        member: target,
                        time: time,
                        reason: (reason ?? translate({ to: language, key: "commands.moderation.ban.no_reason" }) ?? "No reason provided") as string,
                        message_time: 0
                    })
                } else {
                    await target.ban(
                        {
                            deleteMessageSeconds: Math.floor(time / 1000),
                            reason: (reason ?? translate({ to: language, key: "commands.moderation.ban.no_reason" }) ?? "No reason provided") as string
                        }
                    );
                }

                sentMessage = reply({
                    content: ":crossed_swords: " + translate({ to: language, key: "commands.moderation.ban.banned" }).split("[user]").join(`**@${target.user.username}**`).split("[reason]").join((reason ?? translate({ to: language, key: "commands.moderation.ban.no_reason" }) ?? "No reason provided") as string)
                });

                const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "protection", enabled: true });
                if (!pluginEnabled) return;

                if (member.id === guild.ownerId || member.roles.highest.position > (guild.members.me?.roles.highest.position ?? 0) || client.user?.id === member.id) return;

                const executorRoles = member.roles.cache.map(role => role.id);

                const ProtectionSchema = await ProtectionModel.findOne({ guildId: guild.id, type: "ban", enabled: true });
                if (!ProtectionSchema) return;


                const hasWhitelistRole = executorRoles.some(role => ProtectionSchema.whitelist.includes(role));
                if (hasWhitelistRole) return;

                let userUsage = await ProtectionUsageModel.find({ guildId: guild.id, user: member.user.id, type: "ban" });
                const createdUsage = await ProtectionUsageModel.create({
                    guildId: guild.id,
                    user: member.user.id,
                    type: "ban"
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
                                .replace("[type]", "ban")
                                .replace("[limit]", `${userUsage.length}`)
                                .replace("[usage]", (`${ProtectionSchema.limit - userUsage.length}`))
                        });
                    } catch (err) { console.log(err) }
                    return;
                }
                await BanProtectionController({ runtime, settings: ProtectionSchema, guild, member: member, target: target.id, lang: language, channel: logChannel });
            })();
            if (deleteAfter) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage?.delete()
                        .catch((_err: DiscordAPIError) => { });
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
