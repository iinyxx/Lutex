import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AutoModSchema from "@schemas/lutex/server/server_automod.schema";
import { Request, Response } from "express";
import { autoModBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const autoModPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user;
        if (!user) {
            return res.status(401).json({ errors: "you are not authorized" });
        }

        const { guildId } = req.params;
        const { access } = await getGuildDashboardAccess({
            guildId,
            page: "automod",
            memberId: user.id,
        });
        if (access < 2) {
            return res.status(403).json({ errors: "you are not allowed" });
        }

        const request = parseRequestData(autoModBodySchema, req.body, res);
        if (!request) return;

        const serverMod = await AutoModSchema.findOne({ guildId });
        if (serverMod) {
            serverMod.set(request.automod);
            await serverMod.save();
        } else {
            await AutoModSchema.create({ guildId, ...request.automod });
        }

        return res.status(200).json({ ok: true, message: "automod saved" });
    } catch {
        return res.status(500).json({
            ok: false,
            errors: "server error occured while saving the data",
        });
    }
};
