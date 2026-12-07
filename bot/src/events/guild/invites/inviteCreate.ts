import type { BotRuntime } from "@classes/custom/botRuntime";
import globalEventsConfig from "@interfaces/globalEvents";
import inviteModel from "@schemas/lutex/server/server_invites.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";

export default {
    event: "inviteCreate",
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
        const plugins = ["autoroles", "welcomer"]
        const pluginEnabled = await PluginsSchema.findOne({ guildId: invite.guild?.id, name: { $in: plugins }, enabled: true })
        if (!pluginEnabled) return;
        const guildVanity = invite.guild?.vanityURLCode
        await inviteModel.create({
            guildId: invite.guild?.id,
            code: invite.code,
            channelId: invite.channelId,
            inviterId: invite.inviterId,
            uses: invite.uses,
            maxUses: invite.maxUses,
            maxAge: invite.maxAge,
            temporary: invite.temporary,
            vanity: invite.code === guildVanity
        })
    } catch (err) {
        console.log(err)
    }
}
