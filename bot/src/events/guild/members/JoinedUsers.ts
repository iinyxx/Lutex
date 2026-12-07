import type { BotRuntime } from "@classes/custom/botRuntime";
import globalEventsConfig from "@interfaces/globalEvents";
import checkForAuditLogs, { checkForWelcomer, checkForAutoRoles, checkForAntiRaid } from "@collectors/events/JoinedUsers";
import getInviteData from "@functions/discord/invites/data";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";

export default {
    event: "guildMemberAdd",
    run: handleEvent,
} as globalEventsConfig



async function handleEvent(runtime: BotRuntime, member) {
    const { guild } = member;


    const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "trackinvites", enabled: true });
    if (pluginEnabled) {
        await getInviteData(member);
    }

    checkForAntiRaid(runtime, { member });
    checkForWelcomer(runtime, { member });
    checkForAutoRoles(runtime, { member });
    checkForAuditLogs(runtime, { member, type: "member_join" })
}
