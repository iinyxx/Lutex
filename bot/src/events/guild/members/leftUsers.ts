import type { BotRuntime } from "@classes/custom/botRuntime";
import { GuildMember, PartialGuildMember } from "discord.js";
import globalEventsConfig from "@interfaces/globalEvents";
import changeInviteData from "@collectors/events/leftUsers.collector";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import GoodbyeModel from "@schemas/lutex/server/server_goodbye.schema";
import checkForAuditLogs from "@collectors/events/JoinedUsers";

export default {
    event: "guildMemberRemove",
    run: handleEvent,
} as globalEventsConfig;

async function handleEvent(runtime: BotRuntime, member: GuildMember | PartialGuildMember) {
    const { guild } = member;
    if (!guild) return;
    if (!(member instanceof GuildMember)) {
        return;
    }


    const trackInvitesEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "trackinvites", enabled: true });
    if (trackInvitesEnabled) {
        changeInviteData(member);
    }

    checkForAuditLogs(runtime, { member, type: "member_leave" })

    const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "welcomer", enabled: true })
    if (!pluginEnabled) return;

    const goodbyeSchema = await GoodbyeModel.findOne({ enabled: true, guildId: guild.id })
    if (goodbyeSchema) runtime.events.emitEvent("Goodbye", member, goodbyeSchema)
}
