import type { BotRuntime } from "@classes/custom/botRuntime";
import globalEventsConfig from "@interfaces/globalEvents";
import inviteModel from "@schemas/lutex/server/server_invites.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";

export default {
    event: "inviteDelete",
    run: handleEvent,
} as globalEventsConfig

async function handleEvent(runtime: BotRuntime, invite) {

    const { guild } = invite;
    if (!guild) return;

    const server = runtime.discord.guilds.cache.get(guild.id);
    if (!server) return;



    const pluginEnabled = await PluginsSchema.findOne({ guildId: server.id, name: "trackinvites", enabled: true })
    if (!pluginEnabled) return;

    try {
        await inviteModel.deleteOne({ guildId: invite.guild?.id, code: invite.code })
    } catch (err) {
        console.log(err)
    }
}
