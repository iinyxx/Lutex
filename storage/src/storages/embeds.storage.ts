import crypto from "crypto";
import multer from "multer";
import path from "path";
import fs from "fs";
import config from "@config";

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        const uploadDir = config.mode === "production" ? "/app/data/server/embeds" : "public/server/embeds";
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const serverId = req.params.guildId ?? "default";
        const embedId = req.params.embedId ?? 0;

        if (!req.fileCounter) {
            req.fileCounter = 0;
        }
        req.fileCounter++;

        const hash = crypto
            .createHash("md5")
            .update(`${serverId}_${embedId}_${req.fileCounter}`)
            .digest("hex");

        cb(null, `${hash}${path.extname(file.originalname)}`);
    },
});

declare global {
    namespace Express {
        interface Request {
            fileCounter?: number;
        }
    }
}

const EmbedUpload = multer({
    storage,
    limits: { fileSize: 1 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error("Only image files (JPEG, PNG, JPG) are allowed!"));
        }
    },
});

export default EmbedUpload;
