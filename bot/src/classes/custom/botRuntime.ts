import type { Collection } from "discord.js";
import type { Client } from "discord.js";
import type CommandsTimeoutsManager from "@classes/commands/timeouts/CommandsTimeouts";
import type ReplyManager from "@classes/commands/client/ReplyClasses";
import type AntiJoinsRaidManager from "@classes/system/AntiRaid/antiraid.joins.class";
import type ModerationManager from "@classes/system/moderation.class";
import type AntiMessageRaidManager from "@classes/system/AntiRaid/antiraid.messages.class";
import type FairXpManager from "@classes/system/fair_xp.class";
import type VoiceXPManager from "@classes/system/voice_xp.class";
import type ChannelSpeedManager from "@classes/system/Automod/channel_speeds.class";
import type DuplicatedTextManager from "@classes/system/Automod/duplicated_text.class";
import type DuplicatedMessageManager from "@classes/system/Automod/duplicated_message.class";
import type BotEvents from "@classes/custom/lutexEvents.class";

export interface ClusterRuntime {
    id: number;
    info: { TOTAL_SHARDS: number; CLUSTER_COUNT: number };
    broadcastEval<T = unknown>(
        callback: (...args: any[]) => T | Promise<T>,
        options?: Record<string, unknown>,
    ): Promise<T[]>;
    [key: string]: unknown;
}

export interface BotRuntime {
    discord: Client;
    events: BotEvents;
    commands: Collection<string, any>;
    userCommands: Collection<string, any>;
    modals: Collection<string, any>;
    dropdowns: Collection<string, any>;
    buttons: Collection<string, any>;
    services: {
        timeouts: CommandsTimeoutsManager;
        replies: ReplyManager;
        antiJoinsRaid: AntiJoinsRaidManager;
        antiMessageRaid: AntiMessageRaidManager;
        moderation: ModerationManager;
        xp: FairXpManager;
        voiceXp: VoiceXPManager;
        channelSpeed: ChannelSpeedManager;
        duplicatedTexts: DuplicatedTextManager;
        duplicatedMessages: DuplicatedMessageManager;
    };
    cluster: ClusterRuntime;
    shardIdOfGuildId(guildId: string): number;
    clusterIdOfGuildId(guildId: string): number;
    clusterIdOfShardId(shardId: number): number;
}
