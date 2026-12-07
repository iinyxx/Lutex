import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "bun:test";
import type { GuildSnapshot } from "@lutex/contracts/guild-snapshot";
import { BotRpcClient } from "../src/client";
import {
    createBotRpcServer,
    type BotRpcServer,
} from "../src/server";

const token = "test-bot-token";
const guild: GuildSnapshot = {
    id: "guild-123",
    name: "Test Guild",
    description: null,
    icon: "icon-hash",
    banner: null,
    owner_id: "owner-123",
    clientPosition: 10,
    channels: [
        {
            id: "channel-123",
            name: "general",
            type: 0,
            parentId: null,
            nsfw: false,
            position: 0,
        },
    ],
    roles: [
        {
            id: "role-123",
            name: "admin",
            color: 0x663ccf,
            permissions: "8",
            position: 2,
            hoist: true,
            managed: false,
            mentionable: false,
        },
    ],
};

describe("BotRpcClient FetchGuild", () => {
    let server: BotRpcServer | undefined;
    let client: BotRpcClient | undefined;
    let target: string;

    beforeEach(async () => {
        server = createBotRpcServer(token, {
            isReady: () => true,
            async fetchGuild(guildId) {
                return guildId === guild.id ? guild : null;
            },
            async fetchMemberRoles(guildId, userId) {
                return guildId === guild.id && userId === "member-123"
                    ? { roles: ["role-123"] }
                    : null;
            },
        });
        const port = await server.listen("127.0.0.1:0");
        target = `127.0.0.1:${port}`;
        client = new BotRpcClient(target, token);
    });

    afterEach(async () => {
        client?.close();
        if (server) await server.close();
        client = undefined;
        server = undefined;
    });

    it("returns a schema-validated snapshot and reports health", async () => {
        const result = await client!.fetchGuild(guild.id);
        assert.deepEqual(result, guild);

        const serving = await client!.check();
        assert.equal(serving, true);
    });

    it("returns null when the guild is absent", async () => {
        const result = await client!.fetchGuild("missing-guild");
        assert.equal(result, null);
    });

    it("returns the role IDs needed by dashboard permission checks", async () => {
        const result = await client!.fetchMemberRoles(guild.id, "member-123");
        assert.deepEqual(result, { roles: ["role-123"] });
    });

    it("rejects a client with the wrong shared token", async () => {
        const unauthorizedClient = new BotRpcClient(target, "wrong-token");
        let error: unknown;

        try {
            await unauthorizedClient.fetchGuild(guild.id);
        } catch (caught) {
            error = caught;
        } finally {
            unauthorizedClient.close();
        }

        assert.ok(error instanceof Error);
        assert.equal((error as Error & { code?: number }).code, 16);
    });
});
