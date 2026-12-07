import type { BotRuntime } from "@classes/custom/botRuntime";
import globalEventsConfig from "@interfaces/globalEvents";
import AuditHandler from "@collectors/events/logs/auditlog.collector";
import ProtectionHandler from "@collectors/events/logs/protection.collector";

export default {
    event: "guildAuditLogEntryCreate",
    run: handleEvent,
} as globalEventsConfig;


async function handleEvent(runtime: BotRuntime, auditLog, guild) {

    AuditHandler(runtime, auditLog, guild)
    ProtectionHandler(runtime, auditLog, guild)
}
