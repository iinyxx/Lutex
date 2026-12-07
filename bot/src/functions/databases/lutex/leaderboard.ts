import type { PipelineStage } from "mongoose";
import LevelingXpLogs from "@schemas/lutex/server/leveling_xp_logs.schema";
import MemberXp from "@schemas/lutex/server/messages/members_xp.schema";

type Activity = "text" | "voice";
type Entry = { _id: string; text: number; voice: number };
type PageResult = Partial<Record<Activity, Entry[]>> & {
    counts: { text: number; voice: number }[];
};

export async function getLeaderboard(guildId: string, duration: number | null, type: string, requestedPage: number) {
    const activities: Activity[] = type === "text" || type === "voice" ? [type] : ["text", "voice"];
    const pageSize = activities.length === 1 ? 10 : 5;
    const model = duration ? LevelingXpLogs : MemberXp;
    const filter = duration ? { guild: guildId, date: { $gte: new Date(Date.now() - duration) } } : { guildId };

    function fetchPage(page: number) {
        const facets: PipelineStage.Facet["$facet"] = {
            counts: [{ $group: {
                _id: null,
                text: { $sum: { $cond: [{ $gt: ["$text", 0] }, 1, 0] } },
                voice: { $sum: { $cond: [{ $gt: ["$voice", 0] }, 1, 0] } },
            } }],
        };
        for (const activity of activities) {
            facets[activity] = [
                { $match: { [activity]: { $gt: 0 } } },
                { $sort: { [activity]: -1, _id: 1 } },
                { $skip: (page - 1) * pageSize },
                { $limit: pageSize },
            ];
        }
        return model.aggregate<PageResult>([
            { $match: filter },
            { $group: { _id: "$user", text: { $sum: "$text" }, voice: { $sum: "$voice" } } },
            { $facet: facets },
        ]).allowDiskUse(true);
    }

    let page = Number.isSafeInteger(requestedPage * pageSize) ? Math.max(1, requestedPage) : 1;
    let [result] = await fetchPage(page);
    const pagesFor = (activity: Activity) => Math.ceil((result.counts[0]?.[activity] ?? 0) / pageSize);
    const totalPages = Math.max(...activities.map(pagesFor));
    if (page > totalPages && totalPages > 0) {
        page = totalPages;
        [result] = await fetchPage(page);
    }
    const sections = activities.map(activity => ({
        activity,
        totalPages: pagesFor(activity),
        rows: (result[activity] ?? []).map((entry, index) => ({
            rank: (page - 1) * pageSize + index + 1, user: entry._id, xp: entry[activity],
        })),
    })).filter(section => section.rows.length);
    return { page, totalPages, sections };
}
