import { canUpload } from "../../rpc";
import WelcomerUpload from "@storages/welcomer.storage";
import { WelcomerPost } from "controllers/welcomer/welcomer.post.controller";
import express, { Request, Response, NextFunction } from "express";
import multer from "multer";

const router = express.Router();

router.post(
    "/:guildId",
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const { guildId } = req.params;

        try {
            if (!await canUpload(guildId, "welcomerandgoodbye", req.headers.cookie)) {
                res.status(401).json({ errors: "unauthorized" });
                return;
            }
        } catch (err) {
            res.status(401).json({ errors: "unauthorized" });
            return;
        }

        WelcomerUpload.single("images")(req, res, (err) => {
            if (err instanceof multer.MulterError && err.code === "LIMIT_UNEXPECTED_FILE") {
                res.status(400).json({ errors: "File limit exceeded. Maximum 1 images allowed." });
            } else if (err) {
                res.status(500).json({ errors: err.message });
            } else {
                next();
            }
        });
    },
    WelcomerPost
);

export default router;