import { Interaction } from "discord.js";
import type { BotRuntime } from "@classes/custom/botRuntime";

// Component IDs may include underscore-separated arguments, e.g. points_page_2.
function componentFor<T>(registry: ReadonlyMap<string, T>, customId: string): T | undefined {
    let key = customId;
    while (key) {
        const handler = registry.get(key);
        if (handler) return handler;
        const separator = key.lastIndexOf("_");
        if (separator < 0) break;
        key = key.slice(0, separator);
    }
}

export default function getCommandByName(runtime: BotRuntime, interaction: Interaction) {
    if (interaction.isCommand()) {
        return runtime.commands.get(interaction.commandName)
    } else if (interaction.isButton()) {
        return componentFor(runtime.buttons, interaction.customId)
    } else if (interaction.isStringSelectMenu()) {
        return componentFor(runtime.dropdowns, interaction.customId)
    } else if (interaction.isModalSubmit()) {
        return runtime.modals.get(interaction.customId)
    } else {
        return null;
    }
}
