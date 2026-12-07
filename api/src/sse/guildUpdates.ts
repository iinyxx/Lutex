import type { GuildUpdate } from "@lutex/contracts/guild-update";
import type { Response } from "express";

const streamsByGuild = new Map<string, Set<Response>>();

export function subscribeToGuildUpdates(
    guildId: string,
    response: Response,
): () => void {
    let streams = streamsByGuild.get(guildId);
    if (!streams) {
        streams = new Set();
        streamsByGuild.set(guildId, streams);
    }
    streams.add(response);

    let closed = false;
    const unsubscribe = () => {
        if (closed) return;
        closed = true;
        streams?.delete(response);
        if (streams?.size === 0) streamsByGuild.delete(guildId);
        response.off("close", unsubscribe);
    };
    response.once("close", unsubscribe);

    return unsubscribe;
}

export function publishGuildUpdateToStreams(update: GuildUpdate): void {
    const streams = streamsByGuild.get(update.guildId);
    if (!streams) return;

    const event = `event: guild-update\ndata: ${JSON.stringify(update)}\n\n`;
    for (const response of streams) {
        try {
            response.write(event);
            response.flush?.();
        } catch {
            response.end();
        }
    }
}

export function closeGuildUpdateStreams(): void {
    for (const streams of streamsByGuild.values()) {
        for (const response of streams) response.end();
    }
    streamsByGuild.clear();
}
