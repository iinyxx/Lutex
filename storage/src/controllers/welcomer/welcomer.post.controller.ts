import { Request, Response } from "express";

export const WelcomerPost = async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            res.status(400).send("No file was uploaded.");
            return;
        }

        const file = req.file as Express.Multer.File;

        const fileUrl = `${req.protocol}://${req.get("host")}/w/${file.filename}`;

        res.json({
            message: "File uploaded successfully!",
            fileUrl,
        });
        return;
    } catch (error) {
        console.log(error)
        res.status(500).send({ ok: false, errors: "An unknown error occurred" });
        return;
    }
};
