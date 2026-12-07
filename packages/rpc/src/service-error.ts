import * as grpc from "@grpc/grpc-js";

export function serviceError(code: grpc.status, details: string): grpc.ServiceError {
    const error = new Error(details) as grpc.ServiceError;
    error.code = code;
    error.details = details;
    error.metadata = new grpc.Metadata();
    return error;
}
