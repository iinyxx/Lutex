import config from "@config";
import { Request, Response } from "express";
import { AuthUser } from "@functions/auth/Auth";
import { setUserSession } from "@functions/session/SetUserSession";
import { authCallbackQuerySchema } from "../../../validation/requestSchemas";
import { parseRequestData } from "../../../validation/requestValidation";

export const authUser = async (req: Request, res: Response) => {
    try {
        const query = parseRequestData(authCallbackQuerySchema, req.query, res);
        if (!query) {
            return;
        }
        const { ok, data } = await AuthUser({ code: query.code })
        if (!ok || !data?.access_token) {
            res.status(403).json({ ok: false, message: "authentication failed" })
            return;
        }
        const authenticated = await setUserSession({ data, req })
        if (!authenticated.ok) {
            res.status(403).json({ ok: false, message: "authentication failed" })
            return;
        }
        res.redirect(config.oauth2.login_redirect)
    } catch (err) {
        console.log(err)
        res.redirect(config.oauth2.login_redirect)
    }
};
