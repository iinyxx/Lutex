import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ProtectionUsageModel from "@schemas/lutex/server/protection_usage.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ProtectionModel from "@schemas/lutex/server/server_protection.schema";
import { PermissionFlagsBits, ApplicationCommandOptionType, TextChannel, PermissionsBitField, GuildMember, DiscordAPIError } from "discord.js";

export const runner = {
    config: {
        name: "role",
        description: "Toggle a roles from a member",
        type: 1,
        usages: ["/role [member] [role]"],
        examples: ["/role @youseif @moderator"],
    },
    options: [
        {
            name: "member",
            description: "Select the member to toggle roles",
            type: ApplicationCommandOptionType.User,
            required: true,
        },
        {
            name: "role",
            description: "Select the role to toggle to the member",
            type: ApplicationCommandOptionType.Role,
            required: true,
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ManageRoles],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ client, guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member || !(member instanceof GuildMember)) return;
        try {
            let sentMessage: any = null;

            (async () => {

                const target = await args.getMember("member");
                if (!(target instanceof GuildMember) || !target) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.role.no_target" })
                    });
                    return;
                }

                const role = await args.getRole("role");

                if (!role) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.role.no_role" })
                    });
                    return;
                }

                if ((role?.position ?? 0) >= member.roles.highest.position) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.role.highest" })
                    });
                    return;
                }

                if ((guild.members.me?.roles.highest.position ?? 0) < (role?.position ?? 0)) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.role.failed" })
                    });
                    return;
                }

                try {
                    if (target.roles.cache.has(role.id)) {
                        await target.roles.remove(role?.id ?? "")
                        sentMessage = reply({
                            content: translate({ to: language, key: "commands.moderation.role.removed" }).split("[role]").join(`**${role?.name}**`).split("[user]").join(`**${target.user.globalName ?? target.user.username}**`)
                        });
                    } else {
                        await target.roles.add(role?.id ?? "")
                        sentMessage = reply({
                            content: translate({ to: language, key: "commands.moderation.role.added" }).split("[role]").join(`**${role?.name}**`).split("[user]").join(`**${target.user.globalName ?? target.user.username}**`)
                        });
                    }
                } catch (err) {
                    sentMessage = reply({
                        content: translate({ to: language, key: "commands.moderation.role.failed" })
                    });
                    return;
                }



                if (role.permissions instanceof PermissionsBitField && (role.permissions.has(PermissionFlagsBits.Administrator) || role.permissions.has(PermissionFlagsBits.ManageGuild))) {

                    const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "protection", enabled: true });
                    if (!pluginEnabled) return;

                    if (member.id === guild.ownerId || member.roles.highest.position > (guild.members.me?.roles.highest.position ?? 0) || client.user?.id === member.id) return;

                    const executorRoles = member.roles.cache.map(role => role.id);

                    const ProtectionSchema = await ProtectionModel.findOne({ guildId: guild.id, type: "member_dangerous", enabled: true });
                    if (!ProtectionSchema) return;


                    const hasWhitelistRole = executorRoles.some(role => ProtectionSchema.whitelist.includes(role));
                    if (hasWhitelistRole) return;

                    let userUsage = await ProtectionUsageModel.find({ guildId: guild.id, user: member.user.id, type: "member_dangerous" });
                    const createdUsage = await ProtectionUsageModel.create({
                        guildId: guild.id,
                        user: member.user.id,
                        type: "member_dangerous"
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
                                    .replace("[type]", "member_dangerous")
                                    .replace("[limit]", `${userUsage.length}`)
                                    .replace("[usage]", (`${ProtectionSchema.limit - userUsage.length}`))
                            });
                        } catch (err) { console.log(err) }
                        return;
                    }
                }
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
