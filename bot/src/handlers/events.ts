import { isRecord, loadModules } from "./modules";
import type { BotRuntime } from "@classes/custom/botRuntime";

export function loadEvents(runtime: BotRuntime) {
    return loadModules("events", module => {
        const handler = module.default;
        if (!isRecord(handler) || typeof handler.event !== "string" || !handler.event.trim()) {
            throw new Error("Expected a default event descriptor with an event name");
        }
        if (typeof handler.register === "function") {
            handler.register(runtime);
        } else if (typeof handler.run === "function") {
            const run = handler.run as (...args: any[]) => unknown;
            if (handler.target === "internal") {
                runtime.events.listen(handler.event as never, (...args: any[]) => run(runtime, ...args));
            } else {
                runtime.discord.on(handler.event as never, (...args: any[]) => run(runtime, ...args));
            }
        } else {
            throw new Error("Expected an event descriptor with a runtime handler");
        }
    });
}
