import BannedUsersModel from "@schemas/lutex/server/actions/banned_members.schema";
import type { BotRuntime } from "@classes/custom/botRuntime";
import { scheduleAt } from "../../../scheduling/timers";

export default async function handleBanReady(runtime: BotRuntime) {
    const users = await BannedUsersModel.find({
        time: { $ne: null },
        guildId: { $in: [...runtime.discord.guilds.cache.keys()] },
    }).lean();
    for (const user of users) {
        const id = scheduleAt(user.date + user.time, () => {
            runtime.events.emitEvent("GuildMemberUnban", user.guildId, user.user);
        });
        runtime.services.moderation.addBan({ id, user: user.user, guild: user.guildId });
    }
}
