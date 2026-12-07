import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AutoResponderSchema from "@schemas/lutex/server/messages/auto-responder.schema";
import { Request, Response } from "express";


export const autoResponderGetController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "auto-responder", memberId: user?.id })
        if (access === 0) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }

        const guildResponders = await AutoResponderSchema.find({ guildId }).lean();

        const dataToSend = guildResponders.map(({ guildId, ...responder }) => responder);


        res.status(200).json({
            ok: true,
            responders: dataToSend
        })
    } catch (err) {
        res.status(500).json({
            ok: false,
            errors: "an unknown error occured"
        })
    }
}
