import assert from "node:assert/strict";
import { expect, test } from "bun:test";
import { createDashboardClient } from "../src/dashboard-client.cjs";
import { registerDashboardService } from "../src/dashboard-server";
import { createGuildUpdateRpcServer } from "../src/guild-updates";

test("dashboard and upload reads require service credentials and forward the session", async () => {
    const cookie = "lutex.session=fixture";
    const guild = {
        id: "123", name: "Guild", description: null, icon: null, banner: null,
        owner_id: "456", clientPosition: 0, channels: [], roles: [],
    };
    const server = createGuildUpdateRpcServer("bot", () => {}, server =>
        registerDashboardService(server, "internal", {
            async fetchGuild(id, session) { return id === guild.id && session === cookie ? guild : null; },
            async canUpload(id, page, session) { return id === guild.id && page === "embeds" && session === cookie; },
        }),
    );
    const address = `127.0.0.1:${await server.listen("127.0.0.1:0")}`;
    const client = createDashboardClient(address, "internal");
    const unauthorized = createDashboardClient(address, "wrong");
    try {
        expect(await client.fetchGuild(guild.id, cookie)).toEqual(guild);
        expect(await client.canUpload(guild.id, "embeds", cookie)).toBe(true);
        expect(await client.canUpload(guild.id, "embeds", "other")).toBe(false);
        await assert.rejects(unauthorized.fetchGuild(guild.id, cookie), { code: 16 });
    } finally {
        client.close();
        unauthorized.close();
        await server.close();
    }
});
