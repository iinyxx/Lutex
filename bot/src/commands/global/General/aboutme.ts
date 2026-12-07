import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import UsersSchema from "@schemas/lutex/user/users.schema";
import { ApplicationCommandOptionType } from "discord.js";

export const runner = {
    config: {
        name: "aboutme",
        description: "Change/Reset your profile about me",
        type: 1,
        usages: ["/aboutme", "/aboutme [title]"],
        examples: ["/aboutme", "/aboutme I love ice creams"],
    },
    options: [
        {
            name: "title",
            description: "The new title to set",
            type: ApplicationCommandOptionType.String,
            required: false
        }
    ],
    category: "general",
    plugin: null,
    permissions: [],
    cooldown: "10s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, caller, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild) return;
        try {
            const title = (args.getString("title") ?? "").slice(0, 200);
            await UsersSchema.findOneAndUpdate(
                { user: caller.id },
                { description: title },
                { upsert: true, returnDocument: "after" }
            );

            const sentMessage = await reply({
                content: translate({ to: language, key: "commands.general.aboutme.updated" }),
            });
            if (deleteAfter && sentMessage) {
                setTimeout(() => {
                    if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                }, deleteAfter * 1000 + 100);
            }
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
