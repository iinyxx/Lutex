import { Request, Response } from "express";
import DashboardPermissionsSchema from "@schemas/lutex/server/dashboard-permissions.schema";
import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import { dashboardPermissionsBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const dashboardPermissionsPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "dashperms", memberId: user?.id })
        if (access < 2) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }
        const request = parseRequestData(dashboardPermissionsBodySchema, req.body, res);
        if (!request) return;
        const { permissions } = request;

        const bulkOperations = permissions.map((permission) => ({
            updateOne: {
                filter: { page: permission?.page, guildId },
                update: { $set: { ...permission, guildId } },
                upsert: true,
            },
        }));


        try {
            await DashboardPermissionsSchema.bulkWrite(bulkOperations);
            return res.status(200).json({
                ok: true
            });
        } catch (err) {
            return res.status(500).json({
                ok: false,
                errors: "error occured while saving the data"
            })
        }
    } catch (err) {
        return res.status(500).json({
            ok: false,
            errors: "an error occured"
        })
    }

}
