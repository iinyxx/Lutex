import { beforeEach, describe, expect, mock, test } from "bun:test";

let access: 0 | 1 | 2 = 0;
const checkAccess = mock(async (_input: { guildId: string; memberId: string; page: string }) => ({ access }));
mock.module("@functions/databases/lutex/permissions/getGuildDashboardAccess", () => ({ default: checkAccess }));

const { autoResponderGetController } = await import("../src/controllers/guild/database/auto-responder/auto-responder.get.controller");
const { autoResponerPatchController } = await import("../src/controllers/guild/database/auto-responder/auto-responder.patch.controller");
const { welcomerGetController } = await import("../src/controllers/guild/database/welcomer/welcomer.get.controller");
const { WelcomerPatchController } = await import("../src/controllers/guild/database/welcomer/welcomer.patch.controller");
const { AntiRaidPatchController } = await import("../src/controllers/guild/database/anti-raid/anti-raid.patch.controller");
const { EmbedDeleteController } = await import("../src/controllers/guild/database/embeds/embeds.delete.controller");
const { dashboardPermissionsPatchController } = await import("../src/controllers/guild/database/dashboard-permissions/dash-perms.patch.controller");

const req = { session: { user: { id: "user" } }, params: { guildId: "guild", id: "embed" }, body: {} };
function response() {
    return { statusCode: 0, body: undefined as unknown, status(code: number) { this.statusCode = code; return this; }, json(body: unknown) { this.body = body; return this; } };
}

describe("dashboard role permission enforcement", () => {
    beforeEach(() => { checkAccess.mockClear(); });
    const writes = [
        ["auto responders", autoResponerPatchController, "auto-responder"],
        ["welcomer", WelcomerPatchController, "welcomerandgoodbye"],
        ["anti raid", AntiRaidPatchController, "anti-raid"],
        ["embed deletion", EmbedDeleteController, "embeds"],
        ["dashboard permissions", dashboardPermissionsPatchController, "dashperms"],
    ] as const;
    for (const [name, handler, page] of writes) {
        test(`${name} rejects blocked and read-only users`, async () => {
            for (const level of [0, 1] as const) {
                access = level;
                const res = response();
                await handler(req as never, res as never);
                expect(res.statusCode).toBe(403);
                expect(checkAccess).toHaveBeenLastCalledWith({ guildId: "guild", memberId: "user", page });
            }
        });
    }
    for (const [name, handler, page] of [["auto responders", autoResponderGetController, "auto-responder"], ["welcomer", welcomerGetController, "welcomerandgoodbye"]] as const) {
        test(`${name} reads check the corresponding page permission`, async () => {
            access = 0;
            const res = response();
            await handler(req as never, res as never);
            expect(res.statusCode).toBe(403);
            expect(checkAccess).toHaveBeenLastCalledWith({ guildId: "guild", memberId: "user", page });
        });
    }
});
