import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { PermissionFlagsBits, ApplicationCommandOptionType, GuildChannel } from "discord.js";

export const runner = {
    config: {
        name: "hide",
        description: "Hide channel from specific role",
        type: 1,
        usages: ["/hide", "/hide [role]"],
        examples: ["/hide", "/hide @members"],
    },
    options: [
        {
            name: "role",
            description: "Select the role that will be hidden from the channel",
            type: ApplicationCommandOptionType.Role,
            required: false
        }
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ManageRoles],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member, channel, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member || !channel) return;
        try {
            const role = (await args.getRole("role")) ?? guild.roles.everyone;
            try {
                await (channel as GuildChannel).permissionOverwrites.edit(role, { ViewChannel: false });
            } catch {
                const sentMessage = await reply({
                    content: translate({ to: language, key: "commands.moderation.hide.failed" })
                        .split("[role]").join(role.id === guild.id ? "everyone" : role.name)
                        .split("[channel]").join(`<#${channel.id}>`),
                });
                if (deleteAfter && sentMessage) setTimeout(() => {
                    if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                }, deleteAfter * 1000 + 100);
                return;
            }
            const sentMessage = await reply({
                content: translate({ to: language, key: "commands.moderation.hide.success" })
                    .split("[role]").join(role.id === guild.id ? "everyone" : role.name)
                    .split("[channel]").join(`<#${channel.id}>`),
            });
            if (deleteAfter && sentMessage) setTimeout(() => {
                if (sentMessage.deletable) sentMessage.delete().catch(() => {});
            }, deleteAfter * 1000 + 100);
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
