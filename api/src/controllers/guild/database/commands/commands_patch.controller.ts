import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import cmdInfoSchema from "@schemas/lutex/bot_commands.schema";
import ServerCommandsSchema from "@schemas/lutex/server/server_commands.schema";
import { guildCommandsPatchResponseSchema } from "@lutex/contracts/guild-commands";
import { parseGuildCommandsPatchRequest } from "@middlewares/parseGuildCommandsPatchRequest";
import { Request, Response } from "express";

export const commandsPatchController = async (req: Request<{ guildId: string }>, res: Response) => {

    try {

        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }

        const { guildId } = req.params;
        const { access } = await getGuildDashboardAccess({ guildId, page: "commands", memberId: user?.id })
        if (access < 2) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;

        }

        const parsedRequest = parseGuildCommandsPatchRequest(req.body);
        if (!parsedRequest.success) {
            res.status(400).json(parsedRequest.response);
            return;
        }
        const { commands } = parsedRequest.data;

        const globalCMD = await cmdInfoSchema.find().select("name").lean();
        const availableCMD = new Set(globalCMD.map((cmd) => cmd.name));

        const hasUnknownCmd = commands.some((cmd) => !availableCMD.has(cmd.name))
        if (hasUnknownCmd) {
            res.status(400).json({
                ok: false,
                errors: "unknown cmd found"
            })
            return;
        }


        const bulkOperations = commands.map((cmd) => ({
            updateOne: {
                filter: { name: cmd.name, guildId },
                update: { $set: cmd },
                upsert: true,
            },
        }));


        try {
            await ServerCommandsSchema.bulkWrite(bulkOperations);
            res.status(200).json(guildCommandsPatchResponseSchema.parse({ ok: true }));
            return;
        } catch (err) {
            res.status(500).json({
                ok: false,
                errors: "error occured while saving the data"
            })
            return;
        }

    } catch (err) {
        res.status(500).json({
            ok: false,
            errors: "error occured in the Request"
        })
        return;
    }


}
