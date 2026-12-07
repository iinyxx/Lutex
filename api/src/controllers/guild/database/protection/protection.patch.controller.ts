import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import ProtectionModel from "@schemas/lutex/server/server_protection.schema";
import { Request, Response } from "express";
import { protectionBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const ProtectionPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user;
        if (!user) {
            return res.status(401).json({ errors: "you are not authorized" });
        }

        const { guildId } = req.params;
        const { access } = await getGuildDashboardAccess({
            guildId,
            page: "protection",
            memberId: user.id,
        });
        if (access < 2) {
            return res.status(403).json({ errors: "you are not allowed" });
        }

        const request = parseRequestData(protectionBodySchema, req.body, res);
        if (!request) return;

        const bulkOperations = request.protections.map((protection) => ({
            updateOne: {
                filter: { type: protection.type, guildId },
                update: { $set: { ...protection, guildId } },
                upsert: true,
            },
        }));
        await ProtectionModel.bulkWrite(bulkOperations);

        return res.status(200).json({ ok: true });
    } catch {
        return res.status(500).json({
            ok: false,
            errors: "error occured while saving the data",
        });
    }
};
