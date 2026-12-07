import type { BotRuntime } from "@classes/custom/botRuntime";
import { scheduleAt } from "../../../scheduling/timers";
import MutedUsersModel from "@schemas/lutex/server/actions/muted_members.schema";

export default async function handleMuteReady(runtime: BotRuntime) {
    const users = await MutedUsersModel.find({
        time: { $ne: null },
        guildId: { $in: [...runtime.discord.guilds.cache.keys()] },
    }).lean();
    for (const user of users) {
        const id = scheduleAt(user.date + user.time, () => {
            runtime.events.emitEvent("guildMemberUnmute", user.guildId, user.user, user.type);
        });
        runtime.services.moderation.addMute({ id, user: user.user, guild: user.guildId });
    }
}
