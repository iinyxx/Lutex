import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerMembersXpModel from "@schemas/lutex/server/messages/members_xp.schema";
import { PermissionFlagsBits, ApplicationCommandOptionType } from "discord.js";

export const runner = {
    config: {
        name: "xp-remove",
        description: "Remove xp from specific users",
        type: 1,
        usages: ["/xp-remove [member] [xp] [type]"],
        examples: ["/xp-remove @youseif 10 voice"],
    },
    options: [
        {
            name: "member",
            description: "The member to remove xp from",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "xp",
            description: "the xp that will be removed from the user",
            type: ApplicationCommandOptionType.Integer,
            required: true
        },
        {
            name: "type",
            description: "The type of the xp",
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
                {
                    name: "Text",
                    value: "text"
                },
                {
                    name: "Voice",
                    value: "voice"
                }
            ]
        },
    ],
    category: "leveling",
    plugin: "leveling",
    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild) return;
        try {
            const target = await args.getMember("member");
            if (!target) {
                await reply({ content: translate({ to: language, key: "commands.leveling.xp_remove.no_target" }) });
                return;
            }

            const type = args.getString("type") ?? "none";
            if (!["text", "voice"].includes(type)) {
                await reply({
                    content: translate({ to: language, key: "commands.leveling.xp_remove.invalid_type" })
                        .split("[types]").join("``text`` | ``voice``"),
                });
                return;
            }

            const xp = args.getInteger("xp");
            if (xp === null) {
                await reply({ content: translate({ to: language, key: "commands.leveling.xp_remove.invalid_xp" }) });
                return;
            }

            await ServerMembersXpModel.findOneAndUpdate(
                { user: target.id, guildId: guild.id },
                { $inc: { [type]: -xp } },
                { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
            );
            const sentMessage = await reply({
                content: translate({ to: language, key: "commands.leveling.xp_remove.added" })
                    .split("[xp]").join(xp.toString()).split("[member]").join(`${target}`),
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
