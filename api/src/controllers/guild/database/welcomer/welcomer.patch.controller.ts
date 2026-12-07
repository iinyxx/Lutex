import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import GoodbyeModel from "@schemas/lutex/server/server_goodbye.schema";
import WelcomerModel from "@schemas/lutex/server/server_welcomer.schema";
import DMWelcomerModel from "@schemas/lutex/server/server_welcomer_dm.schema";
import WelcomerImageModel from "@schemas/lutex/server/server_welcomer_image.schema";
import { Request, Response } from "express";
import { welcomerBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const WelcomerPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user;
        if (!user) {
            return res.status(401).json({ errors: "you are not authorized" });
        }

        const { guildId } = req.params;
        const { access } = await getGuildDashboardAccess({
            guildId,
            page: "welcomerandgoodbye",
            memberId: user.id,
        });
        if (access < 2) {
            return res.status(403).json({ errors: "you are not allowed" });
        }

        const request = parseRequestData(welcomerBodySchema, req.body, res);
        if (!request) return;

        const { welcomerImage, welcomerText, dmWelcomer, goodbye } = request;
        await Promise.all([
            DMWelcomerModel.findOneAndUpdate(
                { guildId },
                { $set: { ...dmWelcomer, guildId } },
                { upsert: true, returnDocument: "after", runValidators: true },
            ),
            WelcomerImageModel.findOneAndUpdate(
                { guildId },
                { $set: { ...welcomerImage, guildId } },
                { upsert: true, returnDocument: "after", runValidators: true },
            ),
            WelcomerModel.findOneAndUpdate(
                { guildId },
                { $set: { ...welcomerText, guildId } },
                { upsert: true, returnDocument: "after", runValidators: true },
            ),
            GoodbyeModel.findOneAndUpdate(
                { guildId },
                { $set: { ...goodbye, guildId } },
                { upsert: true, returnDocument: "after", runValidators: true },
            ),
        ]);

        return res.status(200).json({ ok: true, message: "updated successfully" });
    } catch {
        return res.status(500).json({
            ok: false,
            errors: "internal server error",
        });
    }
};
