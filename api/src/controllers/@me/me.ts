import calculateLevel from '@functions/javascript/leveling/leveling_func';
import GlobalXPLogs from '@schemas/lutex/global_xp_logs.schema';
import { Request, Response } from 'express';
import { getDbUser } from '@functions/databases/lutex/getUser';
import { currentUserResponseSchema } from '@lutex/contracts/session';

function getChangePercentage(yesterday: number, today: number): number {
    if (yesterday === 0) return today === 0 ? 0 : today;
    return ((today - yesterday) / yesterday) * 100;
}

export const getUser = async (req: Request, res: Response) => {
    try {
        const sessionUser = req.session.user;
        if (!sessionUser?.id) {
            return res.status(401).json(currentUserResponseSchema.parse({ user: null }));
        }

        const userDb = await getDbUser({ id: sessionUser.id });
        const { access_token, refresh_token, ...filteredUser } = sessionUser;
        const { level } = calculateLevel(userDb?.xp ?? 0);

        const midnightToday = new Date();
        midnightToday.setHours(0, 0, 0, 0);
        const lastXPLog = await GlobalXPLogs.findOne({
            user: sessionUser.id,
            date: { $lt: midnightToday },
            xp: { $exists: true },
        }).sort({ date: -1 }).select("xp").lean();
        const xpChange = getChangePercentage(lastXPLog?.xp ?? 0, userDb?.xp ?? 0);

        const response = currentUserResponseSchema.parse({
            user: {
                ...filteredUser,
                xp: userDb?.xp ?? 0,
                rank: userDb?.rank ?? 0,
                level,
                xpChange,
            },
        });
        return res.status(200).json(response);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ user: null });
    }
};
