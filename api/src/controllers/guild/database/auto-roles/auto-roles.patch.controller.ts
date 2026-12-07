import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AutoRolesSchema from "@schemas/lutex/server/roles/auto-roles.schema";
import { Request, Response } from "express";
import { autoRolesBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const autoRolesPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user;
        if (!user) {
            return res.status(401).json({ errors: "you are not authorized" });
        }

        const { guildId } = req.params;
        const { access } = await getGuildDashboardAccess({
            guildId,
            page: "autoroles",
            memberId: user.id,
        });
        if (access < 2) {
            return res.status(403).json({ errors: "you are not allowed" });
        }

        const request = parseRequestData(autoRolesBodySchema, req.body, res);
        if (!request) return;

        const { autorole } = request;
        const serverRoles = await AutoRolesSchema.findOne({ guildId });
        if (!serverRoles) {
            await AutoRolesSchema.create({ ...autorole, guildId });
        } else {
            serverRoles.custom = autorole.custom;
            serverRoles.members = autorole.members;
            serverRoles.bots = autorole.bots;
            await serverRoles.save();
        }

        return res.status(200).json({
            ok: true,
            message: "auto role has been updated",
        });
    } catch {
        return res.status(500).json({
            ok: false,
            errors: "unknown error occured",
        });
    }
};
