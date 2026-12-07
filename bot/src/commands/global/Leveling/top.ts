import config from "@config";
import ms from "@functions/javascript/time_functions/ms";
import "@functions/javascript/time_functions/msToTimeString";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { getLeaderboard } from "@functions/databases/lutex/leaderboard";
import { ApplicationCommandOptionType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";

export const runner = {
    config: {
        name: "top",
        description: "Display list of most active members for a specific duration",
        type: 1,
        usages: ["/top", "/top [time]", "/top [text/voice]", "/top [page]"],
        examples: ["/top 1h", "/top text", "/top 1h voice", "/top text 5", "/top 1h text 34"],
    },
    options: [
        {
            name: "duration",
            description: "The time to get the top members, ex: (3d/10m)",
            type: ApplicationCommandOptionType.String,
            required: false
        },
        {
            name: "type",
            description: "The type of the filter",
            type: ApplicationCommandOptionType.String,
            required: false,
            choices: [
                {
                    name: "Top Text",
                    value: "text"
                },
                {
                    name: "Top Voice",
                    value: "voice"
                }
            ]
        },
        {
            name: "page",
            description: "The page to skip to",
            type: ApplicationCommandOptionType.String,
            required: false
        },
    ],
    category: "leveling",
    plugin: "leveling",
    permissions: [],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member) return;
        try {
            const supplied = [args.getString("duration"), args.getString("type"), args.getString("page")]
                .filter((value): value is string => value !== null);
            const type = supplied.find(value => value === "text" || value === "voice") ?? "all";
            const pageValue = supplied.find(value => /^\d+$/.test(value));
            let time = supplied.map(value => ms(value)).find(value => value && value >= 60 * 1000) ?? null;
            const parsedPage = Number.parseInt(pageValue ?? "1", 10);
            const page = Number.isNaN(parsedPage) ? 1 : parsedPage;

            const embed = new EmbedBuilder()
                .setAuthor({ name: guild.name, iconURL: guild.iconURL({ size: 2048 }) ?? undefined })
                .setThumbnail(guild.iconURL({ size: 2048 }))
                .setTimestamp()
                .setColor(config.defaultEmbedColor)
                .setFooter({
                    text: member.user.globalName ?? member.user.username,
                    iconURL: member.user.displayAvatarURL({ size: 2048 }),
                });

            const leaderboard = await getLeaderboard(guild.id, time, type, page);
            const { page: currentPage, totalPages, sections } = leaderboard;
            if (!sections.length) {
                await reply({ content: translate({ to: language, key: "commands.leveling.top.no_record" }) });
                return;
            }

            const single = type === "text" || type === "voice";
            embed.setTitle(":sparkles: " + translate({ to: language, key: "commands.leveling.top.title" }) + (single ? ` ${currentPage}/${totalPages}` : ""));
            const xpLabel = translate({ to: language, key: "commands.leveling.top.xp" });
            for (const { activity, rows, totalPages: sectionPages } of sections) {
                const label = translate({ to: language, key: `commands.leveling.top.${activity}` });
                const icon = activity === "text" ? ":speech_balloon:" : ":microphone2:";
                embed.addFields({
                    name: `${label} ${icon}` + (single ? "" : ` (${currentPage}/${sectionPages})`),
                    value: rows.map(row => `**#${row.rank}** | <@${row.user}> ${xpLabel}: ${row.xp}`).join("\n"),
                    inline: true,
                });
            }

            const controls = new ActionRowBuilder<ButtonBuilder>();
            if (currentPage > 1) {
                controls.addComponents(new ButtonBuilder()
                    .setCustomId(`lvl-page_${currentPage - 1}_${time}_${type}`)
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji("⏪"));
            }
            if (totalPages > currentPage) {
                controls.addComponents(new ButtonBuilder()
                    .setCustomId(`lvl-page_${currentPage + 1}_${time}_${type}`)
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji("⏩"));
            }

            const sentMessage = await reply({
                embeds: [embed],
                components: controls.components.length ? [controls] : [],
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
