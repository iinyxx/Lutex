import { Request, Response } from "express";
import GlobalPages from "@json/dashbboard-permissions.json"
import DashboardPermissionsSchema from "@schemas/lutex/server/dashboard-permissions.schema";
import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import { dashboardPermissionsResponseSchema } from "@lutex/contracts/dashboard-permissions";


export const dashboardPermissionsGetController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user
        if (!user) {
            res.status(401).json({
                errors: "you are not authorized"
            })
            return;
        }

        const { guildId } = req.params;
        const { access } = await getGuildDashboardAccess({ guildId, page: "dashperms", memberId: user?.id })
        if (access === 0) {
            res.status(403).json({
                errors: "you are not allowed"
            })
            return;
        }
        const globalEnabledPages = GlobalPages.filter((page) => page.enabled)

        const guildPermissions = await DashboardPermissionsSchema.find({ guildId })

        const dataToReturn = globalEnabledPages.map((page) => {
            const schemaPage = guildPermissions.find((Spage) => page.page === Spage.page)

            return {
                page: page.page,
                roles: schemaPage?.roles ?? []
            }
        })

        const response = dashboardPermissionsResponseSchema.safeParse({
            ok: true,
            pages: dataToReturn
        })
        if (!response.success) {
            res.status(500).json({
                ok: false,
                pages: null,
            });
            return;
        }

        res.status(200).json(response.data)
        return;

    } catch {
        res.status(500).json({
            ok: false,
            pages: null
        })
    }
}
