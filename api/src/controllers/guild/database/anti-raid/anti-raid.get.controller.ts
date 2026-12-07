import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AntiRaidModel from "@schemas/lutex/server/server_raid.schema";
import { Request, Response } from "express";

export const AntiRaidGetController = async (req: Request<{ guildId: string }>, res: Response) => {

    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "anti-raid", memberId: user?.id })
        if (access === 0) {
            res.status(403).json({
                ok: false,
                errors: "you are not allowed"
            })
            return;
        }

        const antiRaidData = await AntiRaidModel.findOne({ guildId: guildId });
        res.status(200).json({
            ok: true,
            antiraid: antiRaidData,
        });
        return;

    } catch (error) {
        console.log(error);
        res.status(500).send("Internal Server Error");
        return;
    }
}