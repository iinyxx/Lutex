import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import cmdInfoSchema from "@schemas/lutex/bot_commands.schema";
import ServerCommandsSchema from "@schemas/lutex/server/server_commands.schema";
import { Request, Response } from "express";
import {
    apiErrorResponseSchema,
    guildCommandsResponseSchema,
} from "@lutex/contracts/guild-commands";


export const commandsGetController = async (req: Request<{ guildId: string }>, res: Response) => {

    try {

        const user = req.session.user
        if (!user) {
            res.status(401).json(apiErrorResponseSchema.parse({
                errors: "you are not authorized"
            }))
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "commands", memberId: user?.id })
        if (access === 0) {
            res.status(403).json(apiErrorResponseSchema.parse({
                errors: "you are not allowed"
            }))
            return;
        }


        const globalCMD = await cmdInfoSchema.find()
        const serverCMD = await ServerCommandsSchema.find({ guildId })
        const commandsToSend = globalCMD.map((cmd) => {
            let serverCmdSearch = serverCMD.find((scmd) => scmd.name === cmd.name)
            return {
                shortcuts: serverCmdSearch?.shortcuts ?? [],
                name: cmd?.name ?? "error",
                description: cmd?.description ?? "",
                category: cmd?.category ?? "",
                enabled: serverCmdSearch?.enabled ?? true,
                roles: serverCmdSearch?.roles ?? [],
                channels: serverCmdSearch?.channels ?? [],
                rolesState: serverCmdSearch?.rolesState ?? "enabled",
                channelsState: serverCmdSearch?.channelsState ?? "enabled",
                autodelete: serverCmdSearch?.autodelete ?? false,
                deletetime: serverCmdSearch?.deletetime ?? false,
                deleteafter: serverCmdSearch?.deleteafter ?? 5,
                cmddeleteafter: serverCmdSearch?.cmddeleteafter ?? 5,
            }
        })
        const response = guildCommandsResponseSchema.safeParse({
            ok: true,
            commands: commandsToSend
        });
        if (!response.success) {
            res.status(500).json(apiErrorResponseSchema.parse({
                ok: false,
                errors: "Invalid commands response",
            }));
            return;
        }

        res.status(200).json(response.data)
        return;
    } catch (err) {
        res.status(500).json(apiErrorResponseSchema.parse({
            ok: false,
            errors: "Unable to load commands",
        }));
        return;
    }
}
