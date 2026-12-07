import "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, PermissionFlagsBits } from "discord.js";

export const runner = {
    config: {
        name: "untimeout",
        description: "Untimeouts members",
        type: 1,
        usages: ["/untimeout [member]"],
        examples: ["/untimeout @.inyxx"],
    },
    options: [
        {
            name: "user",
            description: "the user to untimeout",
            type: ApplicationCommandOptionType.User,
            required: true
        },
    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member) return;
        try {
            const target = await args.getMember("user");
            if (!target) {
                await reply({ content: translate({ to: language, key: "commands.moderation.untimeout.no_target" }) });
                return;
            }
            if ((guild.members.me?.roles.highest.position ?? 0) <= target.roles.highest.position || !target.kickable) {
                await reply({ content: translate({ to: language, key: "commands.moderation.untimeout.self_invalid_permissions" }) });
                return;
            }
            if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                await reply({ content: translate({ to: language, key: "commands.moderation.untimeout.invalid_permissions" }) });
                return;
            }
            try {
                await target.timeout(null);
            } catch {
                await reply({ content: translate({ to: language, key: "commands.moderation.untimeout.failed" }) });
                return;
            }
            const sentMessage = await reply({
                content: translate({ to: language, key: "commands.moderation.untimeout.timed_out" }).split("[user]").join(`${target.user}`),
            });
            if (deleteAfter && sentMessage) setTimeout(() => {
                if (sentMessage.deletable) sentMessage.delete().catch(() => {});
            }, deleteAfter * 1000 + 100);
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
