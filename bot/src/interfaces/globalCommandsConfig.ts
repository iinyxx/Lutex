import type { CommandContext } from "@classes/commands/commandContext";
import { ApplicationCommandOptionType } from "discord.js";

interface OptionsConf {
    type: ApplicationCommandOptionType;
    name: string;
    description: string;
    required: boolean;
    assignedString?: string;
    choices?: { name: string; value: string | number }[];
}

interface GlobalCommandsConfig {
    config: {
        name: string;
        description: string;
        type: number;
        usages: string[];
        examples: string[];
    };
    allowInDms?: boolean;
    category: string;
    plugin: string | null;
    options: OptionsConf[];
    permissions: any[];
    cooldown: string | null;
    ephemeralReply: boolean;
    autoReply: boolean;
}

export interface RunnableCommand extends GlobalCommandsConfig {
    run(context: CommandContext): unknown;
}

export default GlobalCommandsConfig;
