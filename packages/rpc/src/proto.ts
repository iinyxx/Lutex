import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { fileURLToPath } from "node:url";
import type { ProtoGrpcType } from "./generated/bot";

const protoPath = fileURLToPath(
    new URL("../proto/lutex/v1/bot.proto", import.meta.url),
);

export function loadBotProto(): ProtoGrpcType {
    const definition = protoLoader.loadSync(protoPath, {
        arrays: true,
        enums: String,
        longs: String,
        oneofs: true,
    });

    return grpc.loadPackageDefinition(definition) as unknown as ProtoGrpcType;
}
