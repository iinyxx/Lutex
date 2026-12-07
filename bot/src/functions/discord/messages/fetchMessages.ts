import { GuildTextBasedChannel, Message } from "discord.js";

interface FetchMessagesOptions {
    reverseArray?: boolean;
    userOnly?: boolean;
    botOnly?: boolean;
    pinnedOnly?: boolean;
    filter?: (msg: Message) => boolean;
    length?: number;
}

export default async function FetchMessages(
    channel: GuildTextBasedChannel,
    options: FetchMessagesOptions = {
        reverseArray: false,
        userOnly: false,
        botOnly: false,
        pinnedOnly: false,
        filter: (_msg: Message) => true,
        length: 100,
    }
): Promise<Message[]> {
    const { reverseArray, userOnly, botOnly, pinnedOnly, filter, length = 100 } = options;
    let messages: Message[] = [];
    let lastID: string | undefined;

    while (messages.length < length) {
        const fetchedMessages = await channel.messages.fetch({
            limit: Math.min(100, length - messages.length),
            ...(lastID && { before: lastID }),
        });

        if (fetchedMessages.size === 0) break;

        let fetchedArray = Array.from(fetchedMessages.values());

        if (userOnly) fetchedArray = fetchedArray.filter((msg) => !msg.author.bot);
        if (botOnly) fetchedArray = fetchedArray.filter((msg) => msg.author.bot);
        if (pinnedOnly) fetchedArray = fetchedArray.filter((msg) => msg.pinned);
        if (filter) fetchedArray = fetchedArray.filter(filter);

        messages = messages.concat(fetchedArray);
        lastID = fetchedMessages.lastKey();
    }

    return reverseArray ? messages.slice(0, length).reverse() : messages.slice(0, length);
};