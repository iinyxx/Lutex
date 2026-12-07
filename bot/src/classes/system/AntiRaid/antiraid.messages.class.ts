import config from "@config";
import type BotEvents from "@classes/custom/lutexEvents.class";

export interface JoinsData {
    id: string;
    date: number;
    messages: number;
}

export interface ChannelData {
    messages: JoinsData[];
    id: string;
}

class Guild {
    id: string;
    raiding: boolean;
    channels: ChannelData[];

    constructor(id: string) {
        this.id = id;
        this.raiding = false;
        this.channels = [];
    }
}

class AntiMessageRaidManager {

    guilds: Guild[];

    constructor(private readonly events: BotEvents) {
        this.guilds = [];
    }

    async addUser(user: JoinsData, guildId: string, channelId: string) {
        let guild = this.guilds.find((guild) => guild.id === guildId);
        if (!guild) {
            guild = new Guild(guildId);
            this.guilds.push(guild);
        }

        let channel = guild.channels.find((channel) => channel.id === channelId);
        if (!channel) {
            channel = { id: channelId, messages: [user] };
            guild.channels.push(channel);
        }

        const userIncluded = channel.messages.find((u) => u.id === user.id);
        if (userIncluded) {
            userIncluded.messages++;
            return;
        }

        channel.messages.push(user);
        return;
    }

    async activateRaiding(guildId: string, channelId: string, users: JoinsData[]) {
        const guild = this.guilds.find((guild) => guild.id === guildId);
        if (!guild) return;
        if (guild.raiding) return;
        guild.raiding = true;
        this.events.emitEvent("MessageRaidActivated", guildId, channelId, users);
    }

    async deactivateRaiding(guildId: string, channelId: string) {
        const guild = this.guilds.find((guild) => guild.id === guildId);
        if (!guild) return;
        const channel = guild.channels.find((channel) => channel.id === channelId);
        if (channel) channel.messages = [];
        guild.raiding = false;
    }

    async checkRaiding(guildId: string, channelId: string, messages: number, time: number): Promise<{ raiding: boolean, users: JoinsData[] }> {
        const guild = this.guilds.find((guild) => guild.id === guildId);
        if (!guild) return { raiding: false, users: [] };

        const channel = guild.channels.find((channel) => channel.id === channelId);
        if (!channel) return { raiding: false, users: [] };

        const timeBeforeSeconds = Math.floor(Date.now() / 1000) - time;

        const channelMessagesAfterTime = channel.messages.filter((user) =>
            Math.floor(user.date / 1000) >= timeBeforeSeconds
        );

        const totalMsgs = channel.messages.reduce((acc, user) => acc + user.messages, 0);

        if (channel.messages.length > messages && totalMsgs < messages) {
            channel.messages = channel.messages.filter((user) =>
                Math.floor(user.date / 1000) >= timeBeforeSeconds
            );
        }

        if (totalMsgs >= messages) {

            const totalMsgNumber = channelMessagesAfterTime.reduce((acc, user) => acc + user.messages, 0);
            const OnlySpammers = channelMessagesAfterTime.filter((user) => Math.round((user.messages / totalMsgNumber) * 100) > config.system.antiRaid.message.msgPercentage);

            await this.activateRaiding(guildId, channelId, OnlySpammers);
            return {
                raiding: true,
                users: channelMessagesAfterTime
            };
        }
        return {
            raiding: false,
            users: []
        };
    }

    checkGuild(guildId: string): boolean {
        const guild = this.guilds.find((guild) => guild.id === guildId);
        if (!guild) return false;
        return guild.raiding;
    }

}

export default AntiMessageRaidManager;
