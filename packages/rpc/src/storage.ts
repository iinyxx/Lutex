import { serviceError } from "./service-error";
import * as grpc from "@grpc/grpc-js";
import { rpcListener } from "./listener";
import { loadBotProto } from "./proto";
import type { StorageServiceHandlers } from "./generated/lutex/bot/v1/StorageService";

export function createStorageClient(address: string) {
    const client = new (loadBotProto().lutex.bot.v1.StorageService)(address, grpc.credentials.createInsecure());
    return {
        close: () => client.close(),
        readImage(path: string): Promise<Buffer> {
            return new Promise((resolve, reject) => {
                client.ReadImage({ path }, { deadline: Date.now() + 5000 }, (err, result) => {
                    if (err || !result) reject(err ?? new Error("Empty image response"));
                    else resolve(result.image);
                });
            });
        },
    };
}

export function createPublicImageServer(read: (path: string) => Promise<Buffer | null>) {
    const server = new grpc.Server();
    const handlers: StorageServiceHandlers = {
        ReadImage(call, callback) {
            void read(call.request.path).then(
                image => image ? callback(null, { image }) : callback(serviceError(grpc.status.NOT_FOUND, "Image unavailable"), null),
                () => callback(serviceError(grpc.status.UNAVAILABLE, "Storage unavailable"), null),
            );
        },
    };
    server.addService(loadBotProto().lutex.bot.v1.StorageService.service, handlers);
    return rpcListener(server);
}
