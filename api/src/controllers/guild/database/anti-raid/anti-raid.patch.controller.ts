import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AntiRaidModel from "@schemas/lutex/server/server_raid.schema";
import { Request, Response } from "express";
import { antiRaidBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const AntiRaidPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "anti-raid", memberId: user?.id })
        if (access < 2) {
            res.status(403).json({
                ok: false,
                errors: "you are not allowed"
            })
            return;
        }


        const request = parseRequestData(antiRaidBodySchema, req.body, res);
        if (!request) return;

        await AntiRaidModel.findOneAndUpdate(
            { guildId },
            { $set: { ...request.antiraid, guildId } },
            { returnDocument: "after", upsert: true, runValidators: true },
        );
        return res.status(200).json({
            ok: true,
        });
    } catch (err) {
        console.log(err)
        return res.status(500).send("Internal Server Error")
    }
}
