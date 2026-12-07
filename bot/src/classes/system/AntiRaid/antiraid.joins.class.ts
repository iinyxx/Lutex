export interface JoinsData {
    id: string;
    date: number;
}
import type BotEvents from "@classes/custom/lutexEvents.class";

class Guild {
    id: string;
    joins: JoinsData[];
    raiding: boolean;

    constructor(id: string, _joins: JoinsData[], _raiding: boolean) {
        this.id = id;
        this.joins = [];
        this.raiding = false;
    }
}

class AntiJoinsRaidManager {

    guilds: Guild[];

    constructor(private readonly events: BotEvents) {
        this.guilds = [];
    }

    async addUser(user: JoinsData, guildId: string) {
        let guild = this.guilds.find((guild) => guild.id === guildId);
        if (!guild) {
            guild = new Guild(guildId, [user], false);
            this.guilds.push(guild);
        }

        const userIncluded = guild.joins.find((u) => u.id === user.id);
        if (userIncluded) return;

        guild.joins.push(user);
        return;
    }

    async activateRaiding(guildId: string, users: JoinsData[]) {
        const guild = this.guilds.find((guild) => guild.id === guildId)
        if (!guild) return;
        if (guild.raiding) return;
        guild.raiding = true;
        this.events.emitEvent("JoinRaidActivated", guildId, users)
    }

    async deactivateRaiding(guildId: string) {
        const guild = this.guilds.find((guild) => guild.id === guildId)
        if (!guild) return;
        guild.raiding = false;
    }

    async checkRaiding(guildId: string, users: number, time: number): Promise<{ raiding: boolean, users: JoinsData[] }> {
        const guild = this.guilds.find((guild) => guild.id === guildId)
        if (!guild) return { raiding: false, users: [] }

        const timeBeforeSeconds = Math.floor(Date.now() / 1000) - time

        const guildJoinsAfterTime = guild.joins.filter((user) =>
            Math.floor(user.date / 1000) >= timeBeforeSeconds
        );

        if (guild.joins.length > users && guildJoinsAfterTime.length < users) {
            guild.joins = guild.joins.filter((user) =>
                Math.floor(user.date / 1000) >= timeBeforeSeconds
            );
        }

        if (guildJoinsAfterTime.length >= users) {
            await this.activateRaiding(guildId, guildJoinsAfterTime)
            return {
                raiding: true,
                users: guildJoinsAfterTime
            }
        }
        return {
            raiding: false,
            users: []
        }
    }

    checkGuild(guildId: string): boolean {
        const guild = this.guilds.find((guild) => guild.id === guildId)
        if (!guild) return false;
        return guild.raiding;
    }

}

export default AntiJoinsRaidManager;
