import { Request, Response } from "express";
import { getUserGuilds } from "@functions/discordUsers/getUserGuilds";

export const userGuilds = async (req: Request, res: Response) => {

    const access_token = req.session.user?.access_token
    const refresh_token = req.session.user?.refresh_token
    const id = req.session.user?.id
    if (!access_token || !id) {
        res.status(401).json({ ok: false, guilds: null })
        return;
    }

    let { guilds, ok } = await getUserGuilds({ access_token: req.session.user?.access_token as string, req, id, refresh_token })
    if (!ok || !guilds) {
        res.status(401).json({ ok: false, guilds: null })
        return;
    }
    res.status(200).json({
        ok: true,
        guilds
    });
    return;
};