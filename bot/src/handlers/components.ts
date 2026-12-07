import type { BotRuntime } from "@classes/custom/botRuntime";
import { isRecord, loadModules, registerByKey } from "./modules";

export function loadComponents(runtime: BotRuntime, kind: "buttons" | "dropdowns") {
    const origins = new Map<string, string>();
    return loadModules(kind, (module, file) => {
        const component = module.default;
        if (!isRecord(component) || typeof component.id !== "string" || !component.id.trim() ||
            component.id !== component.id.trim() || typeof component.run !== "function") {
            throw new Error("Expected a default component with an id and run function");
        }
        registerByKey(runtime[kind], origins, component.id, component, file);
    });
}
