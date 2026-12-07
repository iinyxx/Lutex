export interface VoiceXPUser {
  id: string;
  guild: string;
  channel: string;
  eligible: boolean;
  lastAwardAt: number;
}

const VOICE_XP_INTERVAL_MS = 60_000;

class VoiceXPManager {
  private readonly users = new Map<string, VoiceXPUser>();

  private getKey(userId: string, guildId: string) {
    return `${guildId}:${userId}`;
  }

  addUser(id: string, guild: string, channel: string, eligible: boolean) {
    const key = this.getKey(id, guild);
    const existing = this.users.get(key);
    const now = Date.now();

    if (existing) {
      const moved = existing.channel !== channel;
      const becameEligible = !existing.eligible && eligible;
      existing.channel = channel;
      existing.eligible = eligible;
      if (moved || becameEligible) existing.lastAwardAt = now;
      return;
    }

    this.users.set(key, {
      id,
      guild,
      channel,
      eligible,
      lastAwardAt: now,
    });
  }

  removeUser(id: string, guild: string) {
    this.users.delete(this.getKey(id, guild));
  }

  getUsers() {
    return [...this.users.values()];
  }

  isReadyForAward(user: VoiceXPUser, now = Date.now()) {
    return user.eligible && now - user.lastAwardAt >= VOICE_XP_INTERVAL_MS;
  }

  markAwarded(user: VoiceXPUser, at = Date.now()) {
    const current = this.users.get(this.getKey(user.id, user.guild));
    if (current) current.lastAwardAt = at;
  }

  removeGuildUsers(guild: string) {
    for (const [key, user] of this.users) {
      if (user.guild === guild) this.users.delete(key);
    }
  }
}

export default VoiceXPManager;
