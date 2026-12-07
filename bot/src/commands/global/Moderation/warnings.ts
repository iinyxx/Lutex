import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerWarningsModel from "@schemas/lutex/server/actions/warnings.schema";
import { ApplicationCommandOptionType, ButtonBuilder, ButtonStyle, EmbedBuilder, ActionRowBuilder, PermissionFlagsBits } from "discord.js";

export const runner = {
    config: {
        name: "warnings",
        description: "View user/server warnings",
        type: 1,
        usages: ["/warnings", "/warnings [member]", "/warnings [page]", "/warnings [member] [page]"],
        examples: ["/warnings", "/warnings @youseif", "/warnings 3", "/warnings @youseif 3"],
    },
    options: [
        {
            name: "member",
            description: "The member to view his warnings",
            required: false,
            type: ApplicationCommandOptionType.User,
        },
        {
            name: "page",
            description: "The member of page to view",
            required: false,
            type: ApplicationCommandOptionType.Integer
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
            const target = await args.getMember("member");
            let page = args.getInteger("page") ?? 1;
            let totalWarnings = target
                ? await ServerWarningsModel.countDocuments({ guild: guild.id, to: target.id })
                : await ServerWarningsModel.countDocuments({ guild: guild.id });
            const totalPages = Math.ceil(totalWarnings / 10);
            page = Math.max(1, Math.min(page, totalPages));
            const top10 = target
                ? await ServerWarningsModel.find({ guild: guild.id, to: target.id }).skip((page - 1) * 10).limit(10)
                : await ServerWarningsModel.find({ guild: guild.id }).skip((page - 1) * 10).limit(10);
            if (top10.length === 0) {
                await reply({
                    content: translate({ to: language, key: `commands.moderation.warnings.${target ? "no_warnings_user" : "no_warnings"}` })
                        .split("[guild]").join(guild.name).split("[user]").join(`${target ?? ""}`),
                });
                return;
            }

            const nextButton = new ButtonBuilder().setCustomId(`warnings_page_${page + 1}${target ? `_${target.id}` : ""}`).setStyle(ButtonStyle.Secondary).setEmoji("⏩");
            const beforeButton = new ButtonBuilder().setCustomId(`warnings_page_${page - 1}${target ? `_${target.id}` : ""}`).setStyle(ButtonStyle.Secondary).setEmoji("⏪");
            const embed = new EmbedBuilder()
                .setTitle(translate({ to: language, key: "commands.moderation.warnings.title" }) + ` ${page}/${totalPages}`)
                .setThumbnail(guild.iconURL({ size: 2048 }))
                .setDescription(top10.map(user => {
                    const time = new Date(user.date).getTime();
                    return `**#${user.id}** :stopwatch: <t:${Math.floor(time / 1000)}>\n${translate({ to: language, key: "commands.moderation.warnings.by" })}: <@${user.from}>\n${translate({ to: language, key: "commands.moderation.warnings.to" })}: <@${user.to}>\n\`\`\`${user.reason}\`\`\``;
                }).join("\n"))
                .setTimestamp()
                .setFooter({ text: member.user.globalName ?? member.user.username, iconURL: member.displayAvatarURL({ size: 2048 }) })
                .setColor(config.defaultEmbedColor);
            const controls = new ActionRowBuilder<ButtonBuilder>();
            if (page > 1) controls.addComponents(beforeButton);
            if (totalPages > page) controls.addComponents(nextButton);
            const sentMessage = await reply({ embeds: [embed], components: controls.components.length ? [controls] : [] });
            if (deleteAfter && sentMessage) setTimeout(() => { if (sentMessage.deletable) sentMessage.delete().catch(() => {}); }, deleteAfter * 1000 + 100);
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
