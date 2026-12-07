import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { ApplicationCommandOptionType, PermissionFlagsBits } from "discord.js";

export const runner = {
    config: {
        name: "setnick",
        description: "Changes or reseting the nickname of the user",
        type: 1,
        usages: ["/setnick [member]", "/netnick [member] [new nickname]"],
        examples: ["/setnick @youseif", "/setnick @youseif Awesome!"],
    },
    options: [
        {
            name: "user",
            description: "the user to change the nickname",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "nickname",
            description: "the new nickname of the user",
            type: ApplicationCommandOptionType.String,
            required: false
        },

    ],
    category: "moderation",
    plugin: null,
    permissions: [PermissionFlagsBits.ChangeNickname],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member) return;
        try {
            const target = (await args.getMember("user")) ?? member;
            const nickname = args.getString("nickname");
            if (target.roles.highest.position >= member.roles.highest.position && guild.ownerId !== member.id) {
                await reply({ content: translate({ to: language, key: "commands.moderation.nickname.invalid_permissions" }).split("[user]").join(`**${member.user.globalName ?? member.user.username}**`) });
                return;
            }
            try {
                await target.setNickname(nickname ?? "");
            } catch {
                await reply({ content: translate({ to: language, key: "commands.moderation.nickname.failed" }) });
                return;
            }
            const response = nickname
                ? translate({ to: language, key: "commands.moderation.nickname.changed" }).split("[user]").join(`${target}`).split("[new]").join(`**${nickname}**`)
                : translate({ to: language, key: "commands.moderation.nickname.reset" }).split("[user]").join(`${target}`);
            const sentMessage = await reply({ content: response });
            if (deleteAfter && sentMessage) setTimeout(() => {
                if (sentMessage.deletable) sentMessage.delete().catch(() => {});
            }, deleteAfter * 1000 + 100);
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig
