import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import EmbedModel from "@schemas/lutex/server/messages/embeds.schema";
import { Request, Response } from "express";


export const EmbedGetController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "embeds", memberId: user?.id })
        if (access === 0) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }


        const guildEmbeds = await EmbedModel.find({ guildId })?.select("-_id -guildId -__ve").lean()

        res.status(200).json({
            ok: true,
            embeds: guildEmbeds
        })

    } catch (err) {
        res.status(500).json({
            ok: false,
            errors: "an unknown error occured"
        })
    }
}