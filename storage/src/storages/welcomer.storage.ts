import crypto from "crypto";
import multer from "multer";
import path from "path";
import fs from "fs";
import config from "@config";

const uploadDir = config.mode === "production" ? "/app/data/server/welcomer" : "public/server/welcomer";
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const guildIdParam = req.params.guildId;
        const serverId = (Array.isArray(guildIdParam) ? guildIdParam[0] : guildIdParam) ?? "default";

        const hash = crypto
            .createHash("md5")
            .update(serverId)
            .digest("hex");

        const extension = path.extname(file.originalname).toLowerCase();

        fs.readdir(uploadDir, (err, files) => {
            if (err) return cb(err instanceof Error ? err : new Error(String(err)), "");

            try {
                files.forEach(existingFile => {
                    if (existingFile.startsWith(hash)) {
                        fs.unlinkSync(path.join(uploadDir, existingFile));
                    }
                });
                cb(null, `${hash}${extension}`);
            } catch (fileError) {
                cb(fileError instanceof Error ? fileError : new Error(String(fileError)), "");
            }
        });
    },
});


declare global {
    namespace Express {
        interface Request {
            fileCounter?: number;
            fileValidationError?: string;
        }
    }
}
const WelcomerUpload = multer({
    storage,
    limits: { fileSize: 1 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(null, false);
            req.fileValidationError = "Only image files (JPEG, PNG, JPG) are allowed!";
        }
    },
});


export default WelcomerUpload;
