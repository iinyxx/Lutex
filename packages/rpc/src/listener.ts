import * as grpc from "@grpc/grpc-js";

export function rpcListener(server: grpc.Server) {
    return {
        listen(address: string): Promise<number> {
            return new Promise((resolve, reject) => {
                server.bindAsync(
                    address,
                    grpc.ServerCredentials.createInsecure(),
                    (error, port) => error ? reject(error) : resolve(port),
                );
            });
        },
        close(): Promise<void> {
            return new Promise((resolve) => {
                let closed = false;
                let forceCloseTimer: ReturnType<typeof setTimeout> | undefined;
                const finish = () => {
                    if (closed) return;
                    closed = true;
                    if (forceCloseTimer) clearTimeout(forceCloseTimer);
                    resolve();
                };
                forceCloseTimer = setTimeout(() => {
                    server.forceShutdown();
                    finish();
                }, 5_000);
                server.tryShutdown(finish);
            });
        },
    };
}
