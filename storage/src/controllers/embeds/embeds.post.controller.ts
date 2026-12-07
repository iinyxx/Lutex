import { Request, Response } from "express";

export const EmbedsPost = async (req: Request, res: Response) => {
    try {
        if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
            res.status(400).send("No files were uploaded.");
            return;
        }

        const files = req.files as Express.Multer.File[];

        const fileUrls = files.map(file => `${req.protocol}://${req.get("host")}/e/${file.filename}`);

        res.json({
            message: "Files uploaded successfully!",
            fileUrls,
        });
        return;
    } catch (error) {
        console.log(error)
        res.status(500).send({ ok: false, errors: "unknown error occured" });
        return;
    }
};
