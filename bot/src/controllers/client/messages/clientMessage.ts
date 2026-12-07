import { Message, MessageReplyOptions, TextChannel } from "discord.js";

export default async function handleClientMessagesReply(message: Message, options: MessageReplyOptions) {
    try {
        return await message.reply(options);
    } catch (err) {
        if (message.channel instanceof TextChannel || message.channel.isSendable()) {
            return message.channel.send(options);
        } else {
            return null;
        }
    }
}
