import type { GuildSnapshot } from "@lutex/contracts/guild-snapshot";
export function createDashboardClient(address: string, token: string): {
    fetchGuild(guildId: string, cookie: string): Promise<GuildSnapshot | null>;
    canUpload(guildId: string, page: "welcomerandgoodbye" | "embeds", cookie: string): Promise<boolean>;
    close(): void;
};
