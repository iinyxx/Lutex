import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerMembersXpModel from "@schemas/lutex/server/messages/members_xp.schema";
import { PermissionFlagsBits, ApplicationCommandOptionType, EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder } from "discord.js";

export const runner = {
    config: {
        name: "xp-reset",
        description: "Reset xp for server or member",
        type: 1,
        usages: ["/xp-reset (will reset for EVERY server member if there is no memebr selected)", "/xp-reset [text/voice]", "/xp-reset [text/voice] [member]"],
        examples: ["/xp-reset", "/xp-reset text", "/xp-reset text @youseif"],
    },
    options: [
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
        {
            name: "member",
            description: "The member to reset his xp",
            type: ApplicationCommandOptionType.User,
            required: false
        },
    ],
    category: "leveling",
    plugin: "leveling",
    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member) return;
        try {
            const target = await args.getMember("member");
            const type = args.getString("type") ?? "none";
            if (typeof type !== "string" || !["text", "voice"].includes(type)) {
                await reply({
                    content: translate({ to: language, key: "commands.leveling.xp_reset.invalid_type" })
                        .split("[types]").join("``text`` | ``voice``"),
                });
                return;
            }

            if (target) {
                await ServerMembersXpModel.findOneAndUpdate(
                    { user: target.id, guildId: guild.id },
                    { [type]: 0 },
                );
                const sentMessage = await reply({
                    content: translate({ to: language, key: "commands.leveling.xp_reset.reseted" }).split("[member]").join(`${target}`),
                });
                if (deleteAfter && sentMessage) {
                    setTimeout(() => {
                        if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                    }, deleteAfter * 1000 + 100);
                }
                return;
            }

            const embed = new EmbedBuilder()
                .setAuthor({ name: guild.name, iconURL: guild.iconURL({ size: 2048 }) ?? undefined })
                .setTitle(translate({ to: language, key: "commands.leveling.xp_reset.title" }))
                .setTimestamp()
                .setFooter({
                    text: member.user.globalName ?? member.user.username,
                    iconURL: member.displayAvatarURL({ size: 2048 }),
                })
                .setDescription(translate({ to: language, key: "commands.leveling.xp_reset.description" }))
                .setColor(config.defaultEmbedColor);

            const button = new ButtonBuilder()
                .setLabel(translate({ to: language, key: "commands.leveling.xp_reset.reset" }))
                .setStyle(ButtonStyle.Danger)
                .setEmoji("🗑️")
                .setCustomId(`xp-reset-but_${type}_${member.id}`);
            const row = new ActionRowBuilder<ButtonBuilder>().addComponents(button);
            const sentMessage = await reply({ embeds: [embed], components: [row] });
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