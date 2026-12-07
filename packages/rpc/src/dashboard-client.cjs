const grpc = require("@grpc/grpc-js");
const { loadSync } = require("@grpc/proto-loader");
const fs = require("node:fs");
const path = require("node:path");

function resolveProtoPath() {
    const relativeProtoPath = "packages/rpc/proto/lutex/v1/bot.proto";
    const candidates = [
        path.resolve(process.cwd(), relativeProtoPath),
        path.resolve(process.cwd(), "..", relativeProtoPath),
        path.resolve(__dirname, "../proto/lutex/v1/bot.proto"),
    ];
    const protoPath = candidates.find((candidate) => fs.existsSync(candidate));
    if (!protoPath) {
        throw new Error(
            `Unable to find the Lutex RPC proto file. Checked: ${candidates.join(", ")}`,
        );
    }
    return protoPath;
}

function createDashboardClient(address, token) {
    const proto = loadSync(resolveProtoPath(), {
        arrays: true,
        defaults: true,
    });
    const { DashboardService } = grpc.loadPackageDefinition(proto).lutex.bot.v1;
    const client = new DashboardService(address, grpc.credentials.createInsecure());
    function call(method, request, cookie) {
        const metadata = new grpc.Metadata();
        metadata.set("authorization", `Bearer ${token}`);
        metadata.set("cookie", cookie);
        return new Promise((resolve, reject) => {
            client[method](request, metadata, { deadline: Date.now() + 8000 }, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    }
    return {
        async fetchGuild(guildId, cookie) {
            const { guild } = await call("GetDashboardGuild", { guildId }, cookie);
            if (!guild) return null;
            const { ownerId, ...snapshot } = guild;
            return {
                ...snapshot,
                owner_id: ownerId,
                description: guild.description ?? null,
                icon: guild.icon ?? null,
                banner: guild.banner ?? null,
                clientPosition: guild.clientPosition ?? null,
                channels: guild.channels.map(channel => ({
                    ...channel, parentId: channel.parentId ?? null, nsfw: channel.nsfw ?? null,
                })),
            };
        },
        async canUpload(guildId, page, cookie) {
            const result = await call("CheckUploadAccess", { guildId, page }, cookie);
            return result.allowed === true;
        },
        close() { client.close(); },
    };
}
module.exports = { createDashboardClient };
