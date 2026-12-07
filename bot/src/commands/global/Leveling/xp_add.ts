import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerMembersXpModel from "@schemas/lutex/server/messages/members_xp.schema";
import { PermissionFlagsBits, ApplicationCommandOptionType } from "discord.js";

export const runner = {
    config: {
        name: "xp-add",
        description: "Add xp for specific users",
        type: 1,
        usages: ["/xp-add [member] [xp] [type]"],
        examples: ["/xp-add @youseif 10 text"],
    },
    options: [
        {
            name: "member",
            description: "The member to add xp to",
            type: ApplicationCommandOptionType.User,
            required: true
        },
        {
            name: "xp",
            description: "the xp that will be added to the user",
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
                await reply({ content: translate({ to: language, key: "commands.leveling.xp_add.no_target" }) });
                return;
            }

            const type = args.getString("type") ?? "none";
            if (!["text", "voice"].includes(type)) {
                await reply({
                    content: translate({ to: language, key: "commands.leveling.xp_add.invalid_type" })
                        .split("[types]").join("``text`` | ``voice``"),
                });
                return;
            }

            const xp = args.getInteger("xp");
            if (xp === null) {
                await reply({ content: translate({ to: language, key: "commands.leveling.xp_add.invalid_xp" }) });
                return;
            }

            await ServerMembersXpModel.findOneAndUpdate(
                { user: target.id, guildId: guild.id },
                { $inc: { [type]: xp } },
                { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
            );
            const sentMessage = await reply({
                content: translate({ to: language, key: "commands.leveling.xp_add.added" })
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
