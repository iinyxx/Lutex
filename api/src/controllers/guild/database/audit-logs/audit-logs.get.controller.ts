import { Request, Response } from "express";
import logs from "@json/audit-log.json"
import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import AuditLogsSchema, { IAuditLogsInformation } from "@schemas/lutex/server/server_logs.schema";

export const auditLogsGetController = async (req: Request<{ guildId: string }>, res: Response) => {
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
        if (access === 0) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }
        const enabledLogs = logs.filter((log) => log.enabled === true)

        const guildLogs = await AuditLogsSchema.find({ guildId })

        const serverLogs = enabledLogs.map((log) => {
            const serverLog = guildLogs.find((glog) => glog.type === log.type)
            const dataToSend = {
                type: serverLog?.type ?? log.type,
                enabled: serverLog?.enabled ?? false,
                color: serverLog?.color ?? "#000000",
                channel: serverLog?.channel ?? null,
            } as IAuditLogsInformation
            if (log.channels === true) {
                dataToSend.channelsState = serverLog?.channelsState ?? "enabled"
                dataToSend.channels = serverLog?.channels ?? []
            }
            if (log.roles === true) {
                dataToSend.roles = serverLog?.roles ?? []
                dataToSend.rolesState = serverLog?.rolesState ?? "enabled"
            }
            if (log.executor === true) {
                dataToSend.executor = serverLog?.executor ?? false
            }
            return dataToSend;
        })
        res.status(200).json({
            ok: true,
            logs: serverLogs
        })
        return;
    } catch {
        res.status(500).json({
            ok: false,
            logs: null
        })
        return;
    }
}