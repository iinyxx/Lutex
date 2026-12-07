import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import EmbedModel from "@schemas/lutex/server/messages/embeds.schema";
import { Request, Response } from "express";


export const EmbedDeleteController = async (req: Request<{ guildId: string; id: string }>, res: Response) => {
    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId, id } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "embeds", memberId: user?.id })
        if (access < 2) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }

        const deleted = await EmbedModel.findOneAndDelete({ guildId, id })
        if (!deleted) {
            res.status(404).json({
                ok: false,
                errors: "unknown embed"
            })
            return;
        }
        res.status(200).json({
            ok: true,
            message: "embed deleted"
        })
        return;
    } catch (err) {
        res.status(500).json({
            ok: false,
            errors: "an unknown error occured"
        })
    }
}
