import type { BotRuntime } from "@classes/custom/botRuntime";
import globalEventsConfig from "@interfaces/globalEvents";
import handleMessagesLogs from "@collectors/events/Messages/auditLogs/message.logs.collector";

export default {
    event: "messageDelete",
    run: handleEvent,
} as globalEventsConfig;

async function handleEvent(runtime: BotRuntime, message) {


    if (message.partial) {
        try {
            await message.fetch();
        } catch (error) {
            return;
        }
    }
    handleMessagesLogs(runtime, message);
}
