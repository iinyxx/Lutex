
class Bans {
    id: string;
    user: string;
    guild: string;
    constructor(id: string, user: string, guild: string) {
        this.id = id;
        this.user = user;
        this.guild = guild;
    }
}

class Mutes {
    id: string;
    user: string;
    guild: string;
    constructor(id: string, user: string, guild: string) {
        this.id = id;
        this.user = user;
        this.guild = guild;
    }
}

class ModerationManager {
    mutes: Mutes[];
    bans: Bans[];

    constructor() {
        this.mutes = [];
        this.bans = [];
    }

    addBan(ban: Bans) {
        const existingBanIndex = this.bans.findIndex((b) => b.guild === ban.guild && b.user === ban.user);
        if (existingBanIndex !== -1) {
            this.bans[existingBanIndex] = ban;
        } else {
            this.bans.push(ban);
        }
    }

    addMute(mute: Mutes) {
        const existingMuteIndex = this.mutes.findIndex((m) => m.guild === mute.guild && m.user === mute.user);
        if (existingMuteIndex !== -1) {
            this.mutes[existingMuteIndex] = mute;
        } else {
            this.mutes.push(mute);
        }
    }

    removeBan(guild: string, user: string) {
        const existingBanIndex = this.bans.findIndex((b) => b.guild === guild && (b.user === user || b.id === user));
        if (existingBanIndex !== -1) {
            this.bans.splice(existingBanIndex, 1);
        }
    }

    removeMute(guild: string, user: string) {
        const existingMuteIndex = this.mutes.findIndex((m) => m.guild === guild && (m.user === user || m.id === user));
        if (existingMuteIndex !== -1) {
            this.mutes.splice(existingMuteIndex, 1);
        }
    }
}

export default ModerationManager;