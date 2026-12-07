import type { BotRuntime } from "@classes/custom/botRuntime";
import getMemberInviteInformation from "@functions/discord/invites/memberInviteInfo";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import WelcomerModel from "@schemas/lutex/server/server_welcomer.schema";
import DMWelcomerModel from "@schemas/lutex/server/server_welcomer_dm.schema";
import WelcomerImageModel from "@schemas/lutex/server/server_welcomer_image.schema";
import handleDmWelcomer from "@controllers/system/welcomer/welcomer_dm";
import handleWelcomerTextAndImage from "@controllers/system/welcomer/welcomer_text";

export default {
    event: "Welcomer",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(_runtime: BotRuntime, member) {
    const { guild } = member;

    const welcomerSettings = await WelcomerModel.findOne({ guildId: guild.id, enabled: true })
    const welcomerImage = await WelcomerImageModel.findOne({ guildId: guild.id, enabled: true })
    const welcomerDM = await DMWelcomerModel.findOne({ guildId: guild.id, enabled: true })

    const inviteInfo = await getMemberInviteInformation(member);

    handleWelcomerTextAndImage({ text: welcomerSettings ?? undefined, image: welcomerImage ?? undefined, member, inviteInfo })
    if (welcomerDM) handleDmWelcomer({ settings: welcomerDM, member, inviteInfo })
}
