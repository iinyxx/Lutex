import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { EmbedBuilder, ApplicationCommandOptionType, ButtonBuilder, ButtonStyle, ActionRowBuilder } from "discord.js";

export const runner = {
    config: {
        name: "roles",
        description: "Get all server roles in an embed",
        type: 1,
        usages: ["/roles", "/roles [page]"],
        examples: ["/roles", "/roles 34"],
    },
    options: [
        {
            name: "page",
            description: "Skip roles to this page",
            required: false,
            type: ApplicationCommandOptionType.Integer
        }
    ],
    category: "",
    plugin: null,
    permissions: [],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member) return;
        try {
            let page = args.getInteger("page") ?? 1
                if (Number.isNaN(page)) {
                    await reply({
                        content: translate({ to: language, key: "commands.moderation.points.nan" })
                    });
                    return;
                }

                const roles = guild.roles.cache.sort((a, b) => b.position - a.position).toJSON().slice((page - 1) * 10, page * 10);
                const totalPages = Math.ceil(guild.roles.cache.size / 10);
                page = Math.max(1, Math.min(page, totalPages));

                const startingRank = page === 1 ? 1 : (page - 1) * 10 + 1;
                const membersString = `${translate({ to: language, key: "commands.moderation.roles.members" })}`
                const embed = new EmbedBuilder()
                    .setTitle(translate({ to: language, key: "commands.moderation.roles.title" }) + ` ${page}/${totalPages}`)
                    .setThumbnail(guild.iconURL({ size: 2048 }))
                    .setDescription(
                        roles.map((role, index) => {
                            return `- **#${startingRank + index}** <@&${role.id}> | ${role.members.size} ${membersString} | #${(role.color).toString(16).toUpperCase().padStart(6, '0')}`
                        }).join(`\n`)
                    )
                    .setTimestamp()
                    .setFooter({
                        text: member.user.globalName ?? member.user.username,
                        iconURL: member.displayAvatarURL({ size: 2048 })
                    })
                    .setColor(config.defaultEmbedColor);

                const nextButton = new ButtonBuilder()
                    .setCustomId(`roles_page_${page + 1}`)
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji("⏩");

                const beforeButton = new ButtonBuilder()
                    .setCustomId(`roles_page_${page - 1}`)
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji("⏪");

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
                    if (!sentMessage.deletable) return;
                    sentMessage.delete().catch(() => {});
                }, (deleteAfter * 1000) + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
