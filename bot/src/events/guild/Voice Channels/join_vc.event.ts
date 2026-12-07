import type { BotRuntime } from "@classes/custom/botRuntime";
import globalEventsConfig from "@interfaces/globalEvents";
import handleVcLogs from "@collectors/events/Voice Channels/handleVcLogs";
import handleVoiceXP from "@controllers/events/Voice/voice_xp.handler";

export default {
    event: "voiceStateUpdate",
    run: handleEvent,
} as globalEventsConfig



async function handleEvent(runtime: BotRuntime, oldState, newState) {
    handleVcLogs(runtime, oldState, newState)
    handleVoiceXP(runtime, oldState, newState)
}
