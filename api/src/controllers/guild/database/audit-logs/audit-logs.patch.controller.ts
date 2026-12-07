import { Request, Response } from "express";
import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AuditLogsSchema from "@schemas/lutex/server/server_logs.schema";
import { auditLogsBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const auditLogsPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "audit-logs", memberId: user?.id })
        if (access < 2) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }
        const request = parseRequestData(auditLogsBodySchema, req.body, res);
        if (!request) return;

        const bulkOperations = request.logs.map((log) => ({
            updateOne: {
                filter: { guildId, type: log.type },
                update: { $set: { ...log, guildId } },
                upsert: true,
            },
        }));
        await AuditLogsSchema.bulkWrite(bulkOperations);

        return res.status(200).json({
            ok: true,
            message: "logs updated"
        });
    } catch (err) {
        console.log(err)
        return res.status(500).json({
            ok: false,
            errors: "unknown error has occured"
        })
    }
}
