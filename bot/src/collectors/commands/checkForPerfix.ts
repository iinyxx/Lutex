import type { BotRuntime } from "@classes/custom/botRuntime";
import type { RunnableCommand } from "@interfaces/globalCommandsConfig";
import ServerCommandsModel, { ServerCommandsInterface } from "@schemas/lutex/server/server_commands.schema";
import ServersSchema, { IServerInformation } from "@schemas/lutex/server/servers.schema";

import handlePerfixCommands from "@controllers/events/messageCreate/handlePerfix";
import { Message } from "discord.js";

export default async function checkForPrefix(runtime: BotRuntime, message: Message) {
    try {
        if (!message.guild?.id || message.author.bot) return;

        let server: IServerInformation | null = await ServersSchema.findOne({ serverId: message.guild?.id })
        try {
            if(!server) server = await ServersSchema.create({ serverId: message.guild.id })
        } catch {}

        let prefix = server?.prefix || null
        const args = message.content.split(" ")
        let command: RunnableCommand | null = null;

        let serverCommand: ServerCommandsInterface | null = null;

        if (prefix && message.content.startsWith(prefix)) {
            const commandTyped = message.content.split(prefix).join("").split(" ")[0]
            let searchCommandPrefix = runtime.commands.get(commandTyped)
            if (searchCommandPrefix && commandTyped.length !== 0) command = searchCommandPrefix
            let cmdSchema = await ServerCommandsModel.findOne({
                guildId: message.guild.id,
                name: searchCommandPrefix?.config?.name
            })
            serverCommand = cmdSchema
        } else {
            const searchForShortcut = args[0]
            const ShortcutSearch = await ServerCommandsModel.findOne({
                guildId: message.guild.id,
                enabled: true,
                shortcuts: { $elemMatch: { $eq: searchForShortcut } }
            });
            if (ShortcutSearch) {
                serverCommand = ShortcutSearch
                let searchIfCommandExists = runtime.commands.get(ShortcutSearch.name)
                if (searchIfCommandExists) command = searchIfCommandExists
            }
        }
        if (command) handlePerfixCommands(runtime, { command, message, server: server, serverCommand })
    } catch (err) {
        console.log(err)
    }
}
