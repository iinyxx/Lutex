class Channels {
    channel: string;
    messages: number[];
    lastUpdated: number;
    lastMinuteCooldown: number;

    constructor(channel: string, messages: number[] = []) {
        this.channel = channel;
        this.messages = messages;
        this.lastUpdated = Date.now();
        this.lastMinuteCooldown = 0;
    }
}

class Guild {
    guild: string;
    channels: Channels[];

    constructor(guild: string, channels: Channels[] = []) {
        this.guild = guild;
        this.channels = channels;
    }
}

class ChannelSpeedManager {
    guilds: Guild[];

    constructor() {
        this.guilds = [];
    }

    addChannel(channel: string, guild: string) {
        let foundGuild = this.guilds.find((g) => g.guild === guild);
        if (!foundGuild) {
            const newGuild = new Guild(guild, [new Channels(channel)]);
            this.guilds.push(newGuild);
            return;
        }

        let foundChannel = foundGuild.channels.find((c) => c.channel === channel);
        if (!foundChannel) {
            foundGuild.channels.push(new Channels(channel, [Date.now()]));
            return;
        }
        foundChannel.messages.push(Date.now());
    }

    removeOlderThanTime(time: number) {
        const dateBeforeTime = Date.now() - time;
        this.guilds.forEach((guild) => {
            guild.channels.forEach((channel) => {
                channel.messages = channel.messages.filter(
                    (timestamp) => timestamp >= dateBeforeTime
                );
            });

            guild.channels = guild.channels.filter(
                (channel) => channel.messages.length > 0
            );
        });

        this.guilds = this.guilds.filter((guild) => guild.channels.length > 0);
    }

    updateLastUpdated(guild: string, channel: string) {
        let foundGuild = this.guilds.find((g) => g.guild === guild);
        if (!foundGuild) return;
        let foundChannel = foundGuild.channels.find((c) => c.channel === channel);
        if (!foundChannel) return;
        foundChannel.lastUpdated = Date.now();
    }

    updateLastCooldown(guild: string, channel: string, cooldown: number) {
        let foundGuild = this.guilds.find((g) => g.guild === guild);
        if (!foundGuild) return;
        let foundChannel = foundGuild.channels.find((c) => c.channel === channel);
        if (!foundChannel) return;
        foundChannel.lastMinuteCooldown = cooldown;
    }

    getChannel(guild: string, channel: string): Channels | undefined {
        const foundGuild = this.guilds.find((g) => g.guild === guild);
        if (!foundGuild) return;
        const foundChannel = foundGuild.channels.find((c) => c.channel === channel);
        if (!foundChannel) return;
        return foundChannel
    }
}

export default ChannelSpeedManager;
