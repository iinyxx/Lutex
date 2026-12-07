const XP_COOLDOWN_MS = 60_000;
const ACTIVITY_WINDOW_MS = 60_000;
const BURST_WINDOW_MS = 10_000;
const MIN_MESSAGE_LENGTH = 2;

interface MessageActivity {
  at: number;
  normalized: string;
  characters: number;
  words: Set<string>;
}

interface UserActivity {
  messages: MessageActivity[];
  lastAwardAt: number;
  lastSeenAt: number;
  blockedUntil: number;
}

function normalizeMessage(content: string): string {
  return content
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/https?:\/\/\S+/g, " [link] ")
    .replace(/<@!?\d+>|<#\d+>|<@&\d+>/g, " [mention] ")
    .replace(/\s+/g, " ")
    .trim();
}

function getWords(content: string): Set<string> {
  return new Set(
    content
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((word) => word.length >= 2),
  );
}

class FairXpManager {
  private readonly users = new Map<string, UserActivity>();
  private lastCleanupAt = 0;

  messageAdd(id: string, content: string) {
    const now = Date.now();
    let user = this.users.get(id);
    if (!user) {
      user = {
        messages: [],
        lastAwardAt: 0,
        lastSeenAt: now,
        blockedUntil: 0,
      };
      this.users.set(id, user);
    }

    user.lastSeenAt = now;
    user.messages = user.messages.filter((message) => now - message.at <= ACTIVITY_WINDOW_MS);

    const normalized = normalizeMessage(content);
    const characters = [...normalized].filter((character) =>
      /[\p{L}\p{N}]/u.test(character),
    ).length;

    if (characters >= MIN_MESSAGE_LENGTH) {
      const message: MessageActivity = {
        at: now,
        normalized,
        characters,
        words: getWords(normalized),
      };
      user.messages.push(message);
      this.detectSpam(user, message, now);
    }

    // Keep the in-memory tracker bounded in long-running bot processes.
    if (this.users.size > 5_000 && now - this.lastCleanupAt >= 5 * 60_000) {
      this.lastCleanupAt = now;
      for (const [userId, activity] of this.users) {
        if (now - activity.lastSeenAt > 15 * 60_000) {
          this.users.delete(userId);
        }
      }
    }
  }

  getXP(id: string): number {
    const now = Date.now();
    const user = this.users.get(id);
    if (!user || now < user.blockedUntil) return 0;
    if (now - user.lastAwardAt < XP_COOLDOWN_MS) return 0;

    const eligibleMessages = user.messages.filter(
      (message) => message.at > user.lastAwardAt && now - message.at <= ACTIVITY_WINDOW_MS,
    );
    if (eligibleMessages.length === 0) return 0;

    const uniqueMessages = eligibleMessages.filter(
      (message, index, all) =>
        message.normalized.length < 10 ||
        all.findIndex((candidate) => candidate.normalized === message.normalized) === index,
    );
    if (uniqueMessages.length === 0) return 0;

    const characters = Math.min(
      uniqueMessages.reduce((total, message) => total + message.characters, 0),
      240,
    );
    const uniqueWords = new Set(uniqueMessages.flatMap((message) => [...message.words])).size;
    const randomBonus = Math.floor(Math.random() * 4);
    const xp = 8 + Math.floor(characters / 40) + Math.min(uniqueWords, 8) + randomBonus;

    user.lastAwardAt = now;
    user.messages = user.messages.filter((message) => message.at > now);
    return xp;
  }

  private detectSpam(user: UserActivity, message: MessageActivity, now: number) {
    const recent = user.messages.filter((item) => now - item.at <= BURST_WINDOW_MS);
    const recentCharacters = recent.reduce((total, item) => total + item.characters, 0);
    const repeats = user.messages.filter(
      (item) =>
        now - item.at <= ACTIVITY_WINDOW_MS &&
        item.normalized.length >= 10 &&
        item.normalized === message.normalized,
    ).length;

    if (recent.length >= 14 || (recent.length >= 9 && recentCharacters < 360) || repeats >= 3) {
      user.blockedUntil = Math.max(user.blockedUntil, now + 30_000);
      user.lastAwardAt = now;
      user.messages = [];
    }
  }
}

export default FairXpManager;
