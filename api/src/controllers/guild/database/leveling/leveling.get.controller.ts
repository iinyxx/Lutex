import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import LevelingModel from "@schemas/lutex/server/server_levels.schema";
import { Request, Response } from "express";


export const LevelingGetController = async (req: Request<{ guildId: string }>, res: Response) => {

    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "leveling", memberId: user?.id })
        if (access === 0) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }

        const guildLevels = await LevelingModel.findOne({ guildId })

        res.status(200).json({
            ok: true,
            leveling: guildLevels
        })
        return;

    } catch (error) {
        res.status(500).json({
            errors: "Something went wrong"
        })
        return;
    }
}
