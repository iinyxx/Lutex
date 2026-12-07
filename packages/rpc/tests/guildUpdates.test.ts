import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "bun:test";
import type { GuildUpdate } from "@lutex/contracts/guild-update";
import {
    createGuildUpdateRpcServer,
    GuildUpdateRpcClient,
    type GuildUpdateRpcServer,
} from "../src/guild-updates";

const token = "test-bot-token";
const update: GuildUpdate = {
    kind: "role-updated",
    guildId: "guild-123",
    role: {
        id: "role-123",
        name: "admin",
        color: 0x663ccf,
        position: 2,
        permissions: "8",
    },
    clientPosition: 10,
};

describe("GuildUpdateRpcClient", () => {
    let server: GuildUpdateRpcServer | undefined;
    let client: GuildUpdateRpcClient | undefined;
    let target: string;
    let published: GuildUpdate[];

    beforeEach(async () => {
        published = [];
        server = createGuildUpdateRpcServer(token, (nextUpdate) => {
            published.push(nextUpdate);
        });
        const port = await server.listen("127.0.0.1:0");
        target = `127.0.0.1:${port}`;
        client = new GuildUpdateRpcClient(target, token);
    });

    afterEach(async () => {
        client?.close();
        if (server) await server.close();
        client = undefined;
        server = undefined;
    });

    it("validates and forwards dashboard guild updates", async () => {
        assert.equal(await client!.check(), true);
        await client!.publish(update);
        assert.deepEqual(published, [update]);
    });

    it("forwards deletes, channel changes, and position changes", async () => {
        const updates: GuildUpdate[] = [
            {
                kind: "guild-updated", guildId: "guild-123",
                guild: { name: "Renamed", description: null, icon: null, banner: null, owner_id: "owner" },
            },
            {
                kind: "role-deleted",
                guildId: "guild-123",
                roleId: "role-123",
                clientPosition: 10,
            },
            {
                kind: "channel-updated",
                guildId: "guild-123",
                channel: {
                    id: "channel-123",
                    name: "general",
                    type: 0,
                    parent_id: null,
                },
            },
            {
                kind: "channel-deleted",
                guildId: "guild-123",
                channelId: "channel-123",
            },
            {
                kind: "client-position-updated",
                guildId: "guild-123",
                clientPosition: 10,
            },
        ];

        for (const nextUpdate of updates) {
            await client!.publish(nextUpdate);
        }

        assert.deepEqual(published, updates);
    });

    it("rejects a client with the wrong shared token", async () => {
        const unauthorizedClient = new GuildUpdateRpcClient(
            target,
            "wrong-token",
        );
        try {
            await assert.rejects(() => unauthorizedClient.publish(update));
        } finally {
            unauthorizedClient.close();
        }
    });
});
