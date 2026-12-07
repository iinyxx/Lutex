import { EventEmitter } from "node:events";
import { afterEach, describe, expect, test } from "bun:test";
import type { Response } from "express";
import {
    closeGuildUpdateStreams,
    publishGuildUpdateToStreams,
    subscribeToGuildUpdates,
} from "../src/sse/guildUpdates";

class FakeResponse extends EventEmitter {
    writes: string[] = [];
    ended = false;

    write(chunk: string): boolean {
        this.writes.push(chunk);
        return true;
    }

    end(): this {
        this.ended = true;
        this.emit("close");
        return this;
    }
}

const update = {
    kind: "client-position-updated" as const,
    guildId: "guild-a",
    clientPosition: 4,
};

afterEach(() => closeGuildUpdateStreams());

describe("guild update SSE streams", () => {
    test("publishes updates only to streams subscribed to that guild", () => {
        const guildA = new FakeResponse();
        const guildB = new FakeResponse();
        subscribeToGuildUpdates("guild-a", guildA as unknown as Response);
        subscribeToGuildUpdates("guild-b", guildB as unknown as Response);

        publishGuildUpdateToStreams(update);

        expect(guildA.writes).toEqual([
            `event: guild-update\ndata: ${JSON.stringify(update)}\n\n`,
        ]);
        expect(guildB.writes).toEqual([]);
    });

    test("stops publishing after a stream closes", () => {
        const response = new FakeResponse();
        subscribeToGuildUpdates(
            "guild-a",
            response as unknown as Response,
        );

        response.emit("close");
        publishGuildUpdateToStreams(update);

        expect(response.writes).toEqual([]);
    });

    test("ends active streams during API shutdown", () => {
        const response = new FakeResponse();
        subscribeToGuildUpdates("guild-a", response as unknown as Response);

        closeGuildUpdateStreams();

        expect(response.ended).toBe(true);
        publishGuildUpdateToStreams(update);
        expect(response.writes).toEqual([]);
    });
});
