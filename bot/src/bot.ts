import config from "@config";
import { ClusterClient, getInfo } from "discord-hybrid-sharding";
import { Client, Collection, ShardClientUtil } from "discord.js";
import type { BotRuntime, ClusterRuntime } from "@classes/custom/botRuntime";
import ReplyManager from "@classes/commands/client/ReplyClasses";
import CommandsTimeoutsManager from "@classes/commands/timeouts/CommandsTimeouts";
import BotEvents from "@classes/custom/lutexEvents.class";
import AntiJoinsRaidManager from "@classes/system/AntiRaid/antiraid.joins.class";
import ModerationManager from "@classes/system/moderation.class";
import AntiMessageRaidManager from "@classes/system/AntiRaid/antiraid.messages.class";
import FairXpManager from "@classes/system/fair_xp.class";
import VoiceXPManager from "@classes/system/voice_xp.class";
import ChannelSpeedManager from "@classes/system/Automod/channel_speeds.class";
import DuplicatedTextManager from "@classes/system/Automod/duplicated_text.class";
import DuplicatedMessageManager from "@classes/system/Automod/duplicated_message.class";
import createSingleProcessCluster from "@classes/custom/singleProcessCluster";

const events = new BotEvents();

const timeoutManager = new CommandsTimeoutsManager()
const antiJoinsRaidManagerHandler = new AntiJoinsRaidManager(events)
const antiMessageRaid = new AntiMessageRaidManager(events)
const moderation = new ModerationManager()
const xpManager = new FairXpManager()
const voiceXPManagerHandler = new VoiceXPManager()
const ChannelSpeed = new ChannelSpeedManager()
const duplicatedTexts = new DuplicatedTextManager()
const duplicatedMessages = new DuplicatedMessageManager()

const clusterInfo = config.sharding.enabled ? getInfo() : null;
const clientOptions = {
    ...config.client,
    shards: (clusterInfo?.SHARD_LIST ?? "auto") as number[] | "auto",
    shardCount: clusterInfo?.TOTAL_SHARDS ?? 1,
};

const discord = new Client(clientOptions);
const cluster = (clusterInfo
    ? new ClusterClient(discord)
    : createSingleProcessCluster(discord)) as ClusterRuntime;

const runtime: BotRuntime = {
    discord,
    events,
    commands: new Collection(),
    userCommands: new Collection(),
    modals: new Collection(),
    dropdowns: new Collection(),
    buttons: new Collection(),
    services: {
        timeouts: timeoutManager,
        replies: new ReplyManager(discord),
        antiJoinsRaid: antiJoinsRaidManagerHandler,
        antiMessageRaid,
        moderation,
        xp: xpManager,
        voiceXp: voiceXPManagerHandler,
        channelSpeed: ChannelSpeed,
        duplicatedTexts,
        duplicatedMessages,
    },
    cluster,
    shardIdOfGuildId(guildId) {
        if (!guildId || !/^\d{17,20}$/.test(guildId)) throw new Error("Provided GuildId is not a valid GuildId");
        return ShardClientUtil.shardIdForGuildId(guildId, cluster.info.TOTAL_SHARDS);
    },
    clusterIdOfGuildId(guildId) {
        return this.clusterIdOfShardId(this.shardIdOfGuildId(guildId));
    },
    clusterIdOfShardId(shardId) {
        if (!Number.isInteger(shardId) || shardId < 0 || shardId >= cluster.info.TOTAL_SHARDS) {
            throw new Error("Provided ShardId is out of range");
        }
        const shardsPerCluster = Math.ceil(cluster.info.TOTAL_SHARDS / cluster.info.CLUSTER_COUNT);
        return Math.floor(shardId / shardsPerCluster);
    },
};

export default runtime;
