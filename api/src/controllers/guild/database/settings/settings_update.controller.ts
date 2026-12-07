import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { Request, Response } from "express";
import { serverSettingsBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const serverSettingsUpdateController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }
        const { guildId } = req.params;

        const { access } = await getGuildDashboardAccess({ guildId, page: "setup", memberId: user?.id })
        if (access < 2) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }

        const request = parseRequestData(serverSettingsBodySchema, req.body, res);
        if (!request) return;
        const { plugins, settings } = request;

        if (plugins?.length) {
            try {
                const bulkOps = plugins.map((plugin: string) => ({
                    updateOne: {
                        filter: { name: plugin, guildId: guildId },
                        update: [
                            {
                                $set: {
                                    enabled: { $not: "$enabled" },
                                },
                            },
                        ],
                        upsert: true,
                    },
                }));

                await PluginsSchema.bulkWrite(bulkOps);
            } catch (err) {
                console.error("Error toggling plugins:", err);
                return res.status(409).json({ ok: false, message: "Failed to toggle plugin" });
            }
        }

        if (settings && Object.keys(settings).length > 0) {
            const serverSettings = await ServersSchema.findOne({ serverId: guildId })
            if (serverSettings) {
                serverSettings.prefix = settings?.prefix ?? serverSettings.prefix
                serverSettings.language = settings?.language ?? serverSettings?.language
                await serverSettings.save()
            } else {
                await ServersSchema.create({
                    serverId: guildId,
                    language: settings?.language ?? "en",
                    prefix: settings?.prefix ?? ""
                })
            }
        }


        return res.status(200).json({
            ok: true,
        });
    } catch (error) {
        console.error("Error in serverSettingsController:", error);
        return res.status(500).json({
            errors: ["Internal Server Error"],
        });
    }
};
