import { readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const sourceRoot = fileURLToPath(new URL("../", import.meta.url));
type Folder = "buttons" | "commands" | "dropdowns" | "events";

function discover(directory: string): string[] {
    const files: string[] = [];
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) files.push(...discover(path));
        else if (entry.isFile() && path.endsWith(".ts") && !path.endsWith(".d.ts")) files.push(path);
    }
    return files;
}

export async function loadModules(folder: Folder, register: (module: Record<string, unknown>, file: string) => void) {
    const directory = join(sourceRoot, folder);
    let files: string[];
    try {
        files = discover(directory).sort();
    } catch (error) {
        const failure = error as NodeJS.ErrnoException;
        if (folder === "dropdowns" && failure.code === "ENOENT" && failure.path === directory) return;
        throw error;
    }

    for (const path of files) {
        const file = relative(sourceRoot, path);
        try {
            register(await import(pathToFileURL(path).href), file);
        } catch (error) {
            throw new Error(`Failed to load ${file}: ${error instanceof Error ? error.message : error}`);
        }
    }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function registerByKey<T>(registry: Map<string, T>, origins: Map<string, string>, key: string, handler: T, file: string) {
    if (registry.has(key)) {
        throw new Error(`Duplicate key "${key}" (already registered by ${origins.get(key) ?? "an earlier load"})`);
    }
    registry.set(key, handler);
    origins.set(key, file);
}
