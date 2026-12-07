import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import { Request, Response } from "express";
import ProtectionJSON from "@json/protection.json"
import ProtectionModel, { ProtectionInterface } from "@schemas/lutex/server/server_protection.schema";

export const ProtectionGetController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {

        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "protection", memberId: user?.id })
        if (access === 0) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }

        const enabledProtection = ProtectionJSON.filter((item) => item.enabled)
        const serverProtectionData = await ProtectionModel.find({ guildId })

        const dataToSend = enabledProtection.map((item) => {
            const dataProtection = serverProtectionData.find((protection) => protection.type === item.type)
            const data = {
                type: item.type,
                enabled: dataProtection?.enabled ?? false,
                limiting: dataProtection?.limiting ?? false,
                limitTime: dataProtection?.limitTime ?? "10_s",
                limit: dataProtection?.limit ?? 1,
                whitelist: dataProtection?.whitelist ?? [],
                channel: dataProtection?.channel ?? "",
                punishment: dataProtection?.punishment ?? []
            } as ProtectionInterface
            if(item.recover) data.recover = dataProtection?.recover ?? false
            return data
        });

        res.status(200).json({
            ok: true,
            protection: dataToSend
        })
        return;

    } catch (err) {
        res.status(500).json({
            ok: false,
            errors: "failed to get protection data"
        })
    }
}