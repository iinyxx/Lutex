import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import LevelingModel from "@schemas/lutex/server/server_levels.schema";
import { Request, Response } from "express";
import { levelingBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const LevelingPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user;
        if (!user) {
            return res.status(401).json({ errors: "you are not authorized" });
        }

        const { guildId } = req.params;
        const { access } = await getGuildDashboardAccess({
            guildId,
            page: "leveling",
            memberId: user.id,
        });
        if (access < 2) {
            return res.status(403).json({ errors: "you are not allowed" });
        }

        const request = parseRequestData(levelingBodySchema, req.body, res);
        if (!request) return;

        const serverLeveling = await LevelingModel.findOne({ guildId });
        if (!serverLeveling) {
            await LevelingModel.create({
                guildId,
                text: request.text ?? {},
                voice: request.voice ?? {},
            });
        } else {
            if (request.text) serverLeveling.text = request.text;
            if (request.voice) serverLeveling.voice = request.voice;
            await serverLeveling.save();
        }

        return res.status(200).json({
            ok: true,
            message: "data updated successfuly",
        });
    } catch {
        return res.status(500).json({
            ok: false,
            errors: "could not update leveling data",
        });
    }
};
