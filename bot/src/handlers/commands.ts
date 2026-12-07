import type { BotRuntime } from "@classes/custom/botRuntime";
import config from "@config";
import { REST, Routes } from "discord.js";
import CommandsInformationsSchema from "@schemas/lutex/bot/commands_info.schema";
import { isRecord, loadModules, registerByKey } from "./modules";

export async function loadCommands(runtime: BotRuntime) {
  const origins = new Map<string, string>();
  await loadModules("commands", ({ runner }, file) => {
    if (!isRecord(runner) || !isRecord(runner.config) || typeof runner.run !== "function") {
      throw new Error("Expected a named runner export with config and run");
    }
    const { name, description } = runner.config;
    if (typeof name !== "string" || !name.trim() || name !== name.trim().toLowerCase() ||
        typeof description !== "string" || !description.trim()) {
      throw new Error("Expected a lowercase command name and a description");
    }
    registerByKey(runtime.commands, origins, name, runner, file);
  });
  if (!runtime.commands.size) throw new Error("No commands found");

  // Each cluster needs its local commands, but only cluster 0 publishes the catalog.
  if (runtime.cluster?.id !== 0) return;
  const commands = [...runtime.commands.values()];
  try {
    await Promise.all(commands.map((cmd) => CommandsInformationsSchema.updateOne(
      { name: cmd.config.name },
      { $set: {
        category: cmd.category || "general",
        description: cmd.config.description || "",
        usages: cmd.config.usages || [],
        examples: cmd.config.examples || [],
      } },
      { upsert: true },
    )));
    await CommandsInformationsSchema.deleteMany({ name: { $nin: commands.map((cmd) => cmd.config.name) } });
    console.log(`[HANDLERS - COMMANDS] - Synced ${commands.length} commands to the database.`);

    if (!config.bot.id) {
      console.error("[HANDLERS - COMMANDS] - Bot ID is missing; skipping Discord command registration.");
      return;
    }
    const rest = new REST({ version: "10" }).setToken(config.bot.token);
    await rest.put(Routes.applicationCommands(config.bot.id), {
      body: commands.map((cmd) => ({
        name: cmd.config.name,
        description: cmd.config.description,
        type: cmd.config.type,
        options: cmd.options,
      })),
    });
  } catch (err) {
    console.error("[HANDLERS - COMMANDS] - Failed to sync commands:", err);
  }
}
