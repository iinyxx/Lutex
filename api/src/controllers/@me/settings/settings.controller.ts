import UsersSettingsSchema from "@schemas/lutex/user_settings.schema";
import { Request, Response } from "express";

export const userSettingsController = async (req: Request, res: Response) => {
    try {
        const access_token = req.session.user?.access_token
        const id = req.session.user?.id
        if (!access_token || !id) {
            res.status(401).json({ ok: false, transactions: null })
            return;
        }
        let user = await UsersSettingsSchema.findOne({ user: id })
        if (!user) user = await UsersSettingsSchema.create({ user: id })

        let data = {
            levelup: user.levelup,
            private: user.private,
            xp: user.xp
        }

        res.status(200).json({
            ok: true,
            settings: data
        })
    } catch {
        return res.status(500).json({ ok: false, message: "Could not load settings" });
    }
};
