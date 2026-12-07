import { type Image, loadImage } from '@napi-rs/canvas';
import axios from 'axios';
import config from '@config';
import { createStorageClient } from '@lutex/rpc/storage';

const storage = createStorageClient(config.containerized ? "storage-container:50053" : "127.0.0.1:50053");
const publicCdn = new URL(config.utilities.cdn + "/");

export default async function loadImageFromUrl(url: string): Promise<Image> {
    try {
        const imageUrl = new URL(url);
        if (imageUrl.origin === publicCdn.origin && imageUrl.pathname.startsWith(publicCdn.pathname)) {
            const path = "/" + imageUrl.pathname.slice(publicCdn.pathname.length);
            if (/^\/(?:r|e|w)\//.test(path)) return await loadImage(await storage.readImage(path));
        }
        const response = await axios.get<ArrayBuffer>(url, { responseType: 'arraybuffer' });
        return await loadImage(Buffer.from(response.data));
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Unable to load image from ${url}: ${message}`);
    }
}
