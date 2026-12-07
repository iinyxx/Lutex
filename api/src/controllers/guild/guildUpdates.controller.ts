import hasGuildDashboardAccess from "@functions/discord/hasGuildDashboardAccess";
import { Request, Response } from "express";
import { subscribeToGuildUpdates } from "../../sse/guildUpdates";

export async function guildUpdatesController(
    req: Request<{ guildId: string }>, res: Response,
): Promise<void> {
    const { guildId } = req.params;
    const userId = req.session?.user?.id;
    if (!userId) {
        res.status(401).end();
        return;
    }

    if (!(await hasGuildDashboardAccess({ guildId, userId }))) {
        res.status(403).end();
        return;
    }

    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();
    res.write(": connected\n\n");
    res.flush?.();

    subscribeToGuildUpdates(guildId, res);
    const heartbeat = setInterval(() => {
        res.write(": ping\n\n");
        res.flush?.();
    }, 25_000);
    res.once("close", () => clearInterval(heartbeat));
}
