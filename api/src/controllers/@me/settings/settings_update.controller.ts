import UsersSettingsSchema from "@schemas/lutex/user_settings.schema";
import { Request, Response } from "express";
import { userSettingsBodySchema } from "../../../validation/requestSchemas";
import { parseRequestData } from "../../../validation/requestValidation";

export const userSettingsUpdateController = async (req: Request, res: Response) => {
    try {
        const access_token = req.session.user?.access_token
        const id = req.session.user?.id
        if (!access_token || !id) {
            res.status(401).json({ ok: false, transactions: null })
            return;
        }
        const settings = parseRequestData(userSettingsBodySchema, req.body, res);
        if (!settings) return;

        const updatedUser = await UsersSettingsSchema.findOneAndUpdate(
            { user: id },
            settings,
            { returnDocument: "after", runValidators: true }
        );
        if (!updatedUser) {
            return res.status(404).json({ ok: false, message: "Settings not found" });
        }
        return res.status(200).json({
            ok: true
        })
    } catch (err) {
        return res.status(500).json({ ok: false, message: "Could not update settings" });
    }
};
