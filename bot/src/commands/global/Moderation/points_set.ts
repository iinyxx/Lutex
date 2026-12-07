import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerPointsSchema from "@schemas/lutex/server/points/points.schema";
import { PermissionFlagsBits, ApplicationCommandOptionType } from "discord.js";

export const runner = {
    config: {
        name: "points-set",
        description: "Set specific points to a member",
        type: 1,
        usages: ["/points-set [member] [points]"],
        examples: ["/points-set @.inyxx 100"],
    },
    options: [
        {
            name: "member",
            description: "The member to set his points to",
            required: true,
            type: ApplicationCommandOptionType.User,
        },
        {
            name: "points",
            description: "The number of points to set it to the member",
            required: true,
            type: ApplicationCommandOptionType.Integer,
        }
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
            const target = (await args.getMember("member")) ?? member;
            const amount = args.getInteger("points") ?? 100;
            await ServerPointsSchema.findOneAndUpdate(
                { guild: guild.id, user: target.id },
                { points: amount },
                { upsert: true, returnDocument: "after" },
            );
            const sentMessage = await reply({
                content: translate({ to: language, key: "commands.moderation.points_set.set" })
                    .split("[user]").join(`**${target}**`).split("[points]").join(amount.toString()),
            });
            if (deleteAfter && sentMessage) setTimeout(() => {
                if (sentMessage.deletable) sentMessage.delete().catch(() => {});
            }, deleteAfter * 1000 + 100);
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
