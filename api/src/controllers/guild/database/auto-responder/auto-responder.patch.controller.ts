import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AutoResponderSchema from "@schemas/lutex/server/messages/auto-responder.schema";
import { Request, Response } from "express";
import { autoResponderBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const autoResponerPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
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
        if (access < 2) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }
        const request = parseRequestData(autoResponderBodySchema, req.body, res);
        if (!request) return;
        const { responder, toggle, deleted } = request;

        if (!responder) {
            if (toggle) {
                await AutoResponderSchema.updateMany(
                    { guildId, id: { $in: toggle } },
                    [
                        {
                            $set: {
                                enabled: { $eq: [{ $ifNull: ["$enabled", false] }, false] }
                            }
                        }
                    ],
                    { updatePipeline: true }
                );
            }
            if (deleted) {
                await AutoResponderSchema.deleteMany(
                    { guildId, id: { $in: deleted } }
                );
            }
            return res.status(200).json({
                ok: true,
                message: "updated"
            });
        }

        const existingResponder = responder.id
            ? await AutoResponderSchema.findOne({ guildId, id: responder.id })
            : null;
        if (existingResponder) {
            existingResponder.set(responder);
            await existingResponder.save();
            return res.status(200).json({
                ok: true,
                message: "responder has been saved",
            });
        }

        const newResponder = { ...responder };
        delete newResponder.id;
        const created = await AutoResponderSchema.create({ ...newResponder, guildId });
        return res.status(200).json({
            ok: true,
            message: "responder has been saved",
            id: created.id,
        });
    } catch (err) {
        console.log(err)
        return res.status(500).json({
            ok: false,
            errors: "error occured while handling the responder"
        })
    }
}
