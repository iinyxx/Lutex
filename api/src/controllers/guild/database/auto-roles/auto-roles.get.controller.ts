import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AutoRolesSchema from "@schemas/lutex/server/roles/auto-roles.schema";
import { Request, Response } from "express";


export const autoRolesGetController = async (req: Request<{ guildId: string }>, res: Response) => {

    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "autoroles", memberId: user?.id })
        if (access === 0) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }

        const AutoRole = await AutoRolesSchema.findOne({ guildId })

        const dataToSend = {
            bots: AutoRole?.bots ?? {
                enabled: false,
                roles: []
            },
            members: AutoRole?.members ?? {
                enabled: false,
                roles: []
            },
            custom: AutoRole?.custom ?? []
        }

        res.status(200).json({
            ok: true,
            autorole: dataToSend
        })

    } catch (err) {
        res.status(500).json({
            message: "error occured"
        })
    }

}