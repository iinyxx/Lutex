import { extractChannelId, imporvedSearch } from "@functions/javascript/utils";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { Channel, ChannelType, Message } from "discord.js";

export default async function getChannel({ message, options, name, type }: { message: Message, options: GlobalCommandsConfig, name: string, type: ChannelType }): Promise<Channel | null> {
    try {
        const { guild } = message;
        if (!guild) return null;

        let firstSpaceIndex = message.content.indexOf(" ");
        let messageWithoutCommand =
            firstSpaceIndex !== -1 && firstSpaceIndex < message.content.length - 1
                ? message.content.substring(firstSpaceIndex + 1).split(" ").filter((str) => str.length > 0)
                : null;
        if (!messageWithoutCommand) return null;
        if (messageWithoutCommand.length === 0 || messageWithoutCommand.length < options.options.filter((opt) => opt.required === true).length) return null;
        if (!messageWithoutCommand) return null;

        const channelToGet = options.options.findIndex((opt) => opt.name === name)
        const ChannelMessage = messageWithoutCommand[channelToGet]
        if (!ChannelMessage) return null;

        const channelId = extractChannelId(ChannelMessage)
        if (channelId) {
            let channel: Channel | null = guild.channels.cache.get(channelId) || null
            if (!channel) channel = await guild.channels.fetch(channelId)
            if (channel?.type === type) return channel;
            return null;
        }

        if (ChannelMessage.length <= 2) return null;

        const channels = guild.channels.cache.filter((cha) => imporvedSearch(cha.name, ChannelMessage) && cha.type === type) ?? null
        const channel = channels.first() || null;
        return channel;

    } catch (err) {
        console.log(err)
        return null;
    }
}