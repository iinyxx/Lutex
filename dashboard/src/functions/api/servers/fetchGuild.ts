import "server-only";
import { cookies } from "next/headers";
import { parseDashboardServerEnvironment } from "@lutex/config/dashboard";
import { createDashboardClient } from "@lutex/rpc/dashboard-client";

const config = parseDashboardServerEnvironment(process.env);
const api = createDashboardClient(config.apiRpcAddress, config.apiServerAuthorization);

export default async function fetchDiscordGuild(guildId: string) {
    const session = (await cookies()).get("lutex.session");
    if (!session) return null;
    return api.fetchGuild(guildId, `lutex.session=${encodeURIComponent(session.value)}`).catch(() => null);
}
