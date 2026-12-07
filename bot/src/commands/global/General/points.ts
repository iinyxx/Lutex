import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerPointsSchema from "@schemas/lutex/server/points/points.schema";
import { ApplicationCommandOptionType, ButtonBuilder, ButtonStyle, EmbedBuilder, ActionRowBuilder } from "discord.js";

export const runner = {
    config: {
        name: "points",
        description: "View user points or top points holders in the server",
        type: 1,
        usages: ["/points", "/points [member]", "/points [page]"],
        examples: ["/points","/points @youseif", "/points 5"],
    },
    options: [
        {
            name: "member",
            description: "The member to view his points",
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
    category: "general",
    plugin: null,
    permissions: [],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member) return;
        try {
            const target = await args.getMember("member");
            if (target) {
                const targetPointsSchema = await ServerPointsSchema.findOne({ user: target.id, guild: guild.id });
                const sentMessage = await reply({
                    content: translate({ to: language, key: "commands.moderation.points.info" }).split("[user]").join(`${target}`).split("[points]").join(`${targetPointsSchema?.points ?? 0}`) + " :star:",
                });
                if (deleteAfter && sentMessage) {
                    setTimeout(() => {
                        if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                    }, deleteAfter * 1000 + 100);
                }
                return;
            }

            let page = args.getInteger("page") ?? 1;

                const totalMembers = await ServerPointsSchema.countDocuments({ guild: guild.id });
                const totalPages = Math.ceil(totalMembers / 10);
                page = Math.max(1, Math.min(page, totalPages));
                const top10 = await ServerPointsSchema.find({ guild: guild.id })
                    .sort({ points: -1 })
                    .skip((page - 1) * 10)
                    .limit(10);



                if (top10.length === 0) {
                    const sentMessage = await reply({
                        content: translate({ to: language, key: "commands.moderation.points.no_points" }).split("[guild]").join(guild.name) + " :star:"
                    });
                    if (deleteAfter && sentMessage) {
                        setTimeout(() => {
                            if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                        }, deleteAfter * 1000 + 100);
                    }
                    return;
                }

                const nextButton = new ButtonBuilder()
                    .setCustomId(`points_page_${page + 1}`)
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji("⏩");

                const beforeButton = new ButtonBuilder()
                    .setCustomId(`points_page_${page - 1}`)
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji("⏪");

                const startingRank = page === 1 ? 1 : (page - 1) * 10 + 1;
                const embed = new EmbedBuilder()
                    .setTitle(translate({ to: language, key: "commands.moderation.points.title" }) + ` ${page}/${totalPages}`)
                    .setThumbnail(guild.iconURL({ size: 2048 }))
                    .setDescription(
                        top10.map((user, index) =>
                            `**#${startingRank + index}** <@${user.user}> | ${user.points}`
                        ).join("\n")
                    )
                    .setTimestamp()
                    .setFooter({
                        text: member.user.globalName ?? member.user.username,
                        iconURL: member.displayAvatarURL({ size: 2048 })
                    })
                    .setColor(config.defaultEmbedColor);

                const msgOptions = {
                    embeds: [embed],
                    components: [] as ActionRowBuilder<ButtonBuilder>[]
                }

                const actionRow = new ActionRowBuilder<ButtonBuilder>();
                let hasButtons = false;

                if (page > 1) {
                    actionRow.addComponents(beforeButton);
                    hasButtons = true;
                }
                if (totalPages > page) {
                    actionRow.addComponents(nextButton);
                    hasButtons = true;
                }

                if (hasButtons) {
                    msgOptions.components.push(actionRow);
                }

            const sentMessage = await reply(msgOptions);
            if (deleteAfter && sentMessage) {
                setTimeout(() => {
                    if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                }, deleteAfter * 1000 + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
