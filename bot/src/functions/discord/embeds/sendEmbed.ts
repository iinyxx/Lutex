import type { BotRuntime } from "@classes/custom/botRuntime";
import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, TextChannel, Channel, Embed } from "discord.js";

interface ButtonData {
    label: string;
    style: keyof typeof ButtonStyle;
    link?: string;
    url?: string;
    emoji?: string;
}

interface DropdownData {
    label: string;
    description?: string;
    emoji?: string;
}

interface ResponseData {
    buttons?: ButtonData[];
    buttonsAction?: boolean;
    dropdowns?: DropdownData[];
}

// Align the `title` property with `string | null` to match the `Embed` interface
interface ExtendedEmbed extends Embed {
    content: string;
    title: string | null; // Ensure title is string or null, not string or undefined
}

interface Data {
    embed: Partial<ExtendedEmbed>;
    embedResponse?: boolean;
    response?: ResponseData;
    embedCode?: string;
}

export default async function sendEmbedToChannel(
    runtime: BotRuntime,
    channelId: string,
    data: Data
): Promise<boolean> {
    try {
        const embed = data.embed;
        const components: ActionRowBuilder<any>[] = [];

        if (data.embedResponse) {
            if (data.response?.buttonsAction) {
                const buttons = data.response.buttons || [];
                let ii = 0;
                for (let i = 0; i < buttons.length; i += 5) {
                    const buttonRow = new ActionRowBuilder<ButtonBuilder>();
                    buttons.slice(i, i + 5).forEach((button) => {
                        try {
                            const btn = new ButtonBuilder()
                                .setLabel(button.label)
                                .setStyle(button.link ? ButtonStyle.Link : ButtonStyle[button.style]);

                            if (!button.link) {
                                btn.setCustomId(`embeds-buttons-${ii}-${data.embedCode}`);
                            }

                            if (button.link) {
                                btn.setURL(button.url || "");
                            }

                            if (button.emoji) {
                                btn.setEmoji(button.emoji);
                            }

                            buttonRow.addComponents(btn);
                        } catch (err) {
                            console.error("Error adding button:", err);
                        }
                        ii++;
                    });

                    components.push(buttonRow);
                }
            } else if (data.response?.dropdowns?.length) {
                const selectMenu = new StringSelectMenuBuilder()
                    .setCustomId(`embeds-menu-${data.embedCode}`)
                    .setPlaceholder("Select an option")
                    .addOptions(
                        data.response.dropdowns.map((dropdown, index) => ({
                            label: dropdown.label,
                            description: dropdown.description || "",
                            emoji: dropdown.emoji || "",
                            value: `${index}`,
                        }))
                    );

                const menuRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);
                components.push(menuRow);
            }
        }

        const channel: Channel | undefined = runtime.discord.channels.cache.get(channelId);
        if (channel && channel.isTextBased()) {
            await (channel as TextChannel).send({
                content: embed.content ?? "",
                embeds: [embed as EmbedBuilder],
                components,
            });
        }

        return true;
    } catch (error) {
        console.error("Error sending embed:", error);
        return false;
    }
}
