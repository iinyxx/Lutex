import { extractMentionId } from "@functions/javascript/utils";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import { GuildMember, Message } from "discord.js";

export default async function getMember({ message, options, name }: { message: Message, options: GlobalCommandsConfig, name: string; }): Promise<GuildMember | null> {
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

        const memberToGet = options.options.findIndex((opt) => opt.name === name)

        const memberMessage = messageWithoutCommand[memberToGet]
        if (!memberMessage) return null;

        const usedId = extractMentionId(memberMessage)

        if (usedId) {
            const didHeMention = message.mentions.members?.find((member) => member.id === usedId)
            if (didHeMention) return didHeMention

            const fetchingMember = await guild.members.fetch(usedId)
            return fetchingMember
        }

        if (memberMessage.length <= 2) return null;

        const memberUsingUsername = (await guild.members.search({ query: memberMessage })).first()
        if (memberUsingUsername) return memberUsingUsername;

        return null;
    } catch (err) {
        return null;
    }
}
