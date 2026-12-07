import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseStorageEnvironment } from '@lutex/config/storage';
dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') })

const env = parseStorageEnvironment(process.env);

const config = {
    mode: env.mode,
    port: env.port,
    keys: {
        permissions: env.apiPermissionCheck
    },
    apiRpcAddress: env.apiRpcAddress
}

export default config
