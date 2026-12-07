import handleClientInteractionReply from "@controllers/client/messages/clientInteraction";
import handleClientMessagesReply from "@controllers/client/messages/clientMessage";
import {
    Message,
    CommandInteraction,
    InteractionReplyOptions,
    MessagePayload,
    MessageReplyOptions,
    Client
} from "discord.js";

type ReplyOptions = InteractionReplyOptions | MessageReplyOptions;

class ReplyManager {
    constructor(_client: Client) {
    }

    async reply(interactionOrMessage: CommandInteraction | Message, options: ReplyOptions | MessagePayload): Promise<any> {
        try {

            if (interactionOrMessage instanceof CommandInteraction) {
                return handleClientInteractionReply(interactionOrMessage as CommandInteraction, options as InteractionReplyOptions);
            } else if (interactionOrMessage instanceof Message) {
                return handleClientMessagesReply(interactionOrMessage as Message, options as MessageReplyOptions);
            } else {
                throw new Error("Invalid input: Must be a CommandInteraction or Message.");
            }
        } catch {}
    }
}

export default ReplyManager;
