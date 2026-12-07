import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AutoModSchema from "@schemas/lutex/server/server_automod.schema";
import { Request, Response } from "express";


export const autoModGetController = async (req: Request<{ guildId: string }>, res: Response) => {

    try {

        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "automod", memberId: user?.id })
        if (access === 0) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }

        const serverMod = await AutoModSchema.findOne({ guildId })

        res.status(200).json({
            ok: true,
            automod: serverMod
        })
        return;

    } catch (err) {
        console.log(err)
        res.status(500).json({
            ok: false,
            errors: "server error occured while retrieving the data"
        })
    }
}