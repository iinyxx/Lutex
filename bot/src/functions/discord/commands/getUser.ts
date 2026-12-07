import { extractMentionId, imporvedSearch } from "@functions/javascript/utils";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { User, Message } from "discord.js";

export default async function getUser({ message, options, name }: { message: Message, options: GlobalCommandsConfig, name: string; }): Promise<User | null> {
    try {
        const { client } = message;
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

        const userToGetIndex = options.options.findIndex((opt) => opt.name === name);

        const userMessage = messageWithoutCommand[userToGetIndex];

        const usedId = extractMentionId(userMessage);

        if (usedId) {
            const didHeMention = message.mentions.users?.find((user) => user.id === usedId);
            if (didHeMention) return didHeMention;

            const fetchingUser = await client.users.fetch(usedId);
            return fetchingUser;
        }

        if (userMessage.length <= 2) return null;

        const userUsingUsername = client.users.cache.find((user) => imporvedSearch(user.username, userMessage));
        if (userUsingUsername) return userUsingUsername;

        return null;
    } catch (err) {
        console.log(err);
        return null;
    }
}
