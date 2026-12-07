import client from "../bot";
import config from "@config";
import { lutexDbConnect } from "@databasesFunctions/lutex/connections/connect";
import ready from "@controllers/client/ready";
import { loadComponents } from "@handlers/components";
import { loadCommands } from "@handlers/commands";
import { loadEvents } from "@handlers/events";

export async function initializeBot() {
    await lutexDbConnect();
    client.discord.once("clientReady", () => ready(client).catch(() => process.exit(1)));
    await loadEvents(client);
    await loadComponents(client, "buttons");
    await loadComponents(client, "dropdowns");
    await loadCommands(client);
    await client.discord.login(config.bot.token);
    return client;
}
