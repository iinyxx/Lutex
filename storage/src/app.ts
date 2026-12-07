import { publicImageServer } from "./publicImages";
import express, { Application, ErrorRequestHandler, NextFunction, Request, Response } from 'express';
import embedsRouter from "@router/embeds/embeds.router";
import welcomerRouter from "@router/welcomer/welcomer.router";
import path from 'path';
import cors from 'cors';
import mime from 'mime-types';
import fs from "fs"
import config from '@config';
// import compression from 'compression';
// import helmet from 'helmet';

const __dirname = path.resolve();

const app: Application = express();
export default app;

const dashboardOrigin = new URL(
    process.env.STORAGE_DASHBOARD_URL ?? "http://localhost:3000",
).origin;

app.use(cors({
    origin: (origin, callback) => {
        if (origin === dashboardOrigin || !origin) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'), false);
        }
    },
    methods: ['GET', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
}));

app.set('trust proxy', 'loopback, linklocal, uniquelocal');
// app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ limit: "10kb", extended: true }));

// app.use(compression());
// app.use(helmet());

const serveImageWithoutExtension = (folderPath: string) => {
    return (req: Request, res: Response, _next: NextFunction): void => {
        const imageName = req.params.imageName;
        const possibleExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];

        let foundFilePath: string | null = null;
        for (const ext of possibleExtensions) {
            const filePath = path.join(folderPath, `${imageName}${ext}`);
            if (fs.existsSync(filePath)) {
                foundFilePath = filePath;
                break;
            }
        }

        if (!foundFilePath) {
            res.status(404).send('Image not found');
            return;
        }

        const mimeType = mime.lookup(foundFilePath);
        if (!mimeType) {
            res.status(404).send('Image not found');
            return;
        }

        res.type(mimeType);
        res.sendFile(foundFilePath);
    };
};

const defaultDir = config.mode === "production" ? "/app/data" : "public"

app.use('/ba/:imageName', serveImageWithoutExtension(path.join(defaultDir, `users/banks/avatars`)));
app.use('/bb/:imageName', serveImageWithoutExtension(path.join(defaultDir, `users/banks/banners`)));
app.use('/cba/:imageName', serveImageWithoutExtension(path.join(defaultDir, `bots/avatars`)));
app.use('/cbb/:imageName', serveImageWithoutExtension(path.join(defaultDir, `bots/banners`)));
app.use('/r/:imageName', serveImageWithoutExtension(path.join(__dirname, 'public/bot/ranks')));

app.use('/e', express.static(path.join(defaultDir, `server/embeds`)));
app.use('/w', express.static(path.join(defaultDir, `server/welcomer`)));
app.use('/ba', express.static(path.join(defaultDir, `users/banks/avatars`)));
app.use('/bb', express.static(path.join(defaultDir, `users/banks/banners`)));
app.use('/cba', express.static(path.join(defaultDir, `bots/avatars`)));
app.use('/cbb', express.static(path.join(defaultDir, `bots/banners`)));
app.use('/r', express.static(path.join(__dirname, 'public/bot/ranks')));

app.get('/health/live', (_req, res) => {
    res.status(200).json({ status: 'ok' });
});


const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err.stack);

    const statusCode = err.status || 500;

    res.status(statusCode).json({
        status: 'error',
        message: err.message || 'Internal Server Error',
        stack: process.env.node === 'development' ? err.stack : {}
    });
    return;
};

app.use('/embeds', embedsRouter);
app.use('/welcomer', welcomerRouter);

app.use(errorHandler);

const PORT = config.port;
const imageServer = publicImageServer();
await imageServer.listen("0.0.0.0:50053");
const httpServer = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

process.once("SIGTERM", () => {
    httpServer.close();
    void imageServer.close();
});
