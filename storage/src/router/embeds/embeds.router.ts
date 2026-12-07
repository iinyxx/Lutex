import { canUpload } from "../../rpc";
import EmbedUpload from "@storages/embeds.storage";
import { EmbedsPost } from "controllers/embeds/embeds.post.controller";
import express, { Request, Response, NextFunction } from "express";
import multer from "multer";

const router = express.Router();

router.post(
    "/:guildId/:embedId",
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const { guildId } = req.params;

        try {
            if (!await canUpload(guildId, "embeds", req.headers.cookie)) {
                res.status(401).json({ errors: "unauthorized" });
                return;
            }
        } catch (err) {
            res.status(401).json({ errors: "unauthorized" });
            return;
        }

        EmbedUpload.array("images", 4)(req, res, (err) => {
            if (err instanceof multer.MulterError && err.code === "LIMIT_UNEXPECTED_FILE") {
                res.status(400).json({ errors: "File limit exceeded. Maximum 4 images allowed." });
            } else if (err) {
                res.status(500).json({ errors: err.message });
            } else {
                next();
            }
        });
    },
    EmbedsPost
);

export default router;
