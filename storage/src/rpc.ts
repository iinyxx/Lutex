import { createDashboardClient } from "@lutex/rpc/dashboard-client";
import config from "@config";

const api = createDashboardClient(config.apiRpcAddress, config.keys.permissions);

export function canUpload(guildId: string | string[], page: "embeds" | "welcomerandgoodbye", cookie?: string) {
    return typeof guildId === "string" && !!cookie && api.canUpload(guildId, page, cookie);
}
