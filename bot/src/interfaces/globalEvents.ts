import { ClientEvents } from 'discord.js';
import type { BotRuntime } from '@classes/custom/botRuntime';

interface globalEventsConfig {
    event: keyof ClientEvents;
    run?: (runtime: BotRuntime, ...args: any[]) => unknown;
    register?: (runtime: BotRuntime) => void;
}
export default globalEventsConfig
