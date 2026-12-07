import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { guildUpdates } from "../../../rpc/guildUpdates";
import { DiscordAPIError } from "discord.js";
import mongoose from "mongoose";

export const runner = {
    config: {
        name: "ping",
        description: "Testing the bot connections status",
        type: 1,
        usages: ["/ping"],
        examples: [],
    },
    options: [],
    category: "general",
    plugin: null,
    permissions: [],
    cooldown: "0s",
    ephemeralReply: false,
    autoReply: true,
    run: async ({ client, language, deleteAfter, createdTimestamp, reply }: CommandContext) => {
        try {

            const errorMessage = translate({ to: language, key: "commands.general.ping.error" })
            const offlineMessage = translate({ to: language, key: "commands.general.ping.offline" })

            const startTime = Date.now();

            const botLatency = startTime - createdTimestamp;

            const apiLatency = client.ws.ping;

            let dbLatency;
            try {
                if (!mongoose.connection.db) {
                    dbLatency = errorMessage;
                } else {
                    const dbStart = Date.now();
                    await mongoose.connection.db.command({ ping: 1 });
                    dbLatency = Date.now() - dbStart;
                }
            } catch (error) {
                dbLatency = errorMessage;
            }

            const rpcStart = Date.now();
            const rpcLatency = await guildUpdates.check()
                .then(serving => serving ? Date.now() - rpcStart : offlineMessage)
                .catch(() => offlineMessage);

            const replyMessage = `🏓 **${translate({ to: language, key: "commands.general.ping.pong" })}
- ${translate({ to: language, key: "commands.general.ping.bot" })}: \`${botLatency}${typeof botLatency === "number" ? "ms" : ""}\`
- ${translate({ to: language, key: "commands.general.ping.api" })}: \`${apiLatency}${typeof apiLatency === "number" ? "ms" : ""}\`
- ${translate({ to: language, key: "commands.general.ping.database" })}: \`${dbLatency}${typeof dbLatency === "number" ? "ms" : ""}\`
- gRPC: \`${rpcLatency}${typeof rpcLatency === "number" ? "ms" : ""}\`**`;

            const sentMessage = await reply({
                content: replyMessage,
            });

            if (deleteAfter) {
                setTimeout(() => {
                    if (!sentMessage || !sentMessage.deletable) return;
                    sentMessage
                        .delete()
                        .catch((err: DiscordAPIError) => {
                            console.error("Failed to delete message:", err);
                        });
                }, deleteAfter * 1000 + 100);
            }
            return;
        } catch (err) {
            console.error(err);
        }
    },
} as GlobalCommandsConfig;
