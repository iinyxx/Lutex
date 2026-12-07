import "@functions/discord/embeds/sendEmbed";
import AutoResponderSchema from "@schemas/lutex/server/messages/auto-responder.schema";
import EmbedModel from "@schemas/lutex/server/messages/embeds.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import { Message, TextChannel } from "discord.js";

export default async function autoReplyHandler({ message }: { message: Message }) {
    try {
        const { guild, author, content, channel, member } = message;
        if (!guild || author.bot || !channel || !member) return;

        const autoRepliesPlugin = await PluginsSchema.findOne({ enabled: true, name: "responder", guildId: guild.id });
        if (!autoRepliesPlugin) return;

        const serverResponders = await AutoResponderSchema.find({
            guildId: guild.id,
            enabled: true,
        });
        if (serverResponders.length === 0) return;

        const searchForResponder = serverResponders.find((responder) =>
            responder.triggerType === 1 && responder.trigger === content || responder.triggerType === 2 && content.includes(responder.trigger)
        )
        if (!searchForResponder) return;

        if (searchForResponder.roles.length > 0) {
            if (searchForResponder.rolesState === "disabled") {
                const hasRole = searchForResponder.roles.some((role) => member?.roles.cache.has(role));
                if (!hasRole) return;
            } else {
                const hasRole = searchForResponder.roles.some((role) => member?.roles.cache.has(role));
                if (hasRole) return;
            }
        }

        if (searchForResponder.channels.length > 0) {
            if (searchForResponder.channelsState === "disabled") {
                if (!searchForResponder.channels.includes(channel.id)) return;
            } else {
                if (searchForResponder.channels.includes(channel.id)) return;
            }
        }

        const responder = searchForResponder.responds[Math.floor(Math.random() * searchForResponder.responds.length)];

        let messageSent: Message | null = null;
        if (responder.type === 0) {
            if (searchForResponder.respondType === 1 || searchForResponder.respondType === 2) {
                messageSent = await message.reply({
                    content: responder.content,
                    allowedMentions: searchForResponder.respondType === 2 ? { parse: ["users", "roles"] } : undefined
                }).catch(() => null) ?? null;
            } else if (searchForResponder.respondType === 3) {
                messageSent = await (channel as TextChannel).send(responder.content);
            } else if (searchForResponder.respondType === 4) {
                messageSent = await author.send(responder.content);
            }
        } else {
            const embed = await EmbedModel.findOne({ id: responder.embed });
            if (!embed) return;

            const cleanedEmbed = {
                ...embed.toObject(),
                timestamp: embed.timestamp === "true" ? new Date().toISOString() : undefined,
                video: embed.video && embed.video.url ? { url: embed.video.url } : undefined,
            };

            if (searchForResponder.respondType === 1 || searchForResponder.respondType === 2) {
                messageSent = await message.reply({
                    embeds: [cleanedEmbed],
                    content: embed.content,
                    allowedMentions: searchForResponder.respondType === 2 ? { parse: ["users", "roles"] } : undefined
                });

            } else if (searchForResponder.respondType === 3) {
                messageSent = await (channel as TextChannel).send({
                    embeds: [cleanedEmbed],
                    content: embed.content,
                })
            } else if (searchForResponder.respondType === 4) {
                messageSent = await author.send({
                    embeds: [cleanedEmbed],
                    content: embed.content,
                })
            }
        }

        const deleteAfter = searchForResponder.deleteAfter
            ? Math.min(Math.max(searchForResponder.deleteAfterTime ?? 0, 0), 60)
            : null;

        const cmdDeleteAfter = searchForResponder.deleteCmd
            ? Math.min(Math.max(searchForResponder.deleteCmdTime ?? 0, 0), 60)
            : null;

        if (cmdDeleteAfter) {
            setTimeout(() => {
                message.delete().catch(() => { });
            }, cmdDeleteAfter * 1000);
        }

        if (deleteAfter) {
            setTimeout(() => {
                messageSent?.delete().catch(() => { });
            }, deleteAfter * 1000);
        }

    } catch (err) {
        console.log(err)
    }
}