import type { BotRuntime } from "@classes/custom/botRuntime";
import getMemberInviteInformation from "@functions/discord/invites/memberInviteInfo";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import AutoRolesSchema from "@schemas/lutex/server/roles/auto-roles.schema";

export default {
    event: "autoRole",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(_runtime: BotRuntime, member) {
    try {
        const { guild } = member

        const guildAutorole = await AutoRolesSchema.findOne({ guildId: guild.id })
        if (!guildAutorole) return;

        const inviteInfo = await getMemberInviteInformation(member)
        if (inviteInfo.invite?.code) {

            const customInviteSettings = guildAutorole.custom.find((inv) => inv.invite === inviteInfo.invite?.code)
            if (customInviteSettings) {
                const { roles } = customInviteSettings
                await member.roles.add(roles).catch(() => { })
                return;
            }
        }

        if (guildAutorole.members.enabled && !member.user.bot) {
            const roles = guildAutorole.members.roles
            await member.roles.add(roles).catch(() => { })
            return;
        }

        if (guildAutorole.bots.enabled && member.user.bot) {
            const roles = guildAutorole.bots.roles
            await member.roles.add(roles).catch(() => { })
            return;
        }

    } catch (err) {
        console.log(err)
    }
}
