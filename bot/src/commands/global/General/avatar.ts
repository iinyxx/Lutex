import config from "@config";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, EmbedBuilder } from "discord.js";

export const runner = {
    config: {
        name: "avatar",
        description: "view your or others profile image",
        type: 1,
        usages: ["/avatar", "/avatar [user]"],
        examples: ["/avatar", "/avatar @youseif"],
    },
    options: [
        {
            name: "user",
            description: "the user to view their image",
            type: ApplicationCommandOptionType.User,
            required: false
        }
    ],
    category: "general",
    plugin: null,
    permissions: [],
    cooldown: "0s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ args, member: callerMember, deleteAfter, reply }: CommandContext) {
        try {
            const member = (await args.getMember("user")) ?? callerMember;
            if (!member) return;

            const user = member.user;

            const avatarURL = user.avatarURL({ size: 2048 }) ?? user.defaultAvatarURL;

            const embed = new EmbedBuilder()
                .setAuthor({ name: user.username, url: avatarURL })
                .setImage(avatarURL)
                .setColor(config.defaultEmbedColor);

            const sentMessage = await reply({ embeds: [embed] });

            if (deleteAfter) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage.delete().catch(() => {});
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
