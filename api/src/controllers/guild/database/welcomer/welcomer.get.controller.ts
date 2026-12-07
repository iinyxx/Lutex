import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import GoodbyeModel from "@schemas/lutex/server/server_goodbye.schema";
import WelcomerModel from "@schemas/lutex/server/server_welcomer.schema";
import DMWelcomerModel from "@schemas/lutex/server/server_welcomer_dm.schema";
import WelcomerImageModel from "@schemas/lutex/server/server_welcomer_image.schema";
import { Request, Response } from "express";

export const welcomerGetController = async (req: Request<{ guildId: string }>, res: Response) => {

    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;
        const { access } = await getGuildDashboardAccess({ guildId, page: "welcomerandgoodbye", memberId: user?.id })
        if (access === 0) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }

        const [welcomerImage, welcomerText, goodbye, dmWelcomer] = await Promise.all([
            WelcomerImageModel.findOne({ guildId }),
            WelcomerModel.findOne({ guildId }),
            GoodbyeModel.findOne({ guildId }),
            DMWelcomerModel.findOne({ guildId }),
        ]);

        res.status(200).json({
            ok: true,
            welcomer: {
                welcomerImage,
                welcomerText,
                goodbye,
                dmWelcomer
            }
        })
    } catch {
        return res.status(500).json({
            ok: false,
            errors: "could not load welcomer settings",
        });
    }
}
