import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createPublicImageServer } from "@lutex/rpc/storage";
import config from "@config";

export function publicImageServer() {
    const dataDir = config.mode === "production" ? "/app/data" : "public";
    return createPublicImageServer(async path => {
        const rank = /^\/r\/(\d+)(?:\.webp)?$/.exec(path);
        const upload = /^\/(w|e)\/([a-f0-9]{32}\.(?:png|webp|jpe?g|gif))$/i.exec(path);
        let filename: string;
        if (rank) filename = join("public/bot/ranks", rank[1] + ".webp");
        else if (upload) filename = join(dataDir, "server", upload[1] === "w" ? "welcomer" : "embeds", upload[2]);
        else return null;
        try {
            return await readFile(filename);
        } catch (err) {
            if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
            throw err;
        }
    });
}
