import Argon2 from "../custom/kas";
import Fingerprint from "./fingerprint";
import Cipher from "../custom/cipher";

export interface KASConfig {
    i: number;
    m: number;
    r: number;
    c: number;
}

class PassFingerprint {
    public generateRandomKASConfig(): KASConfig {
        const rand = (min: number, max: number) =>
            Math.floor(Math.random() * (max - min + 1)) + min;

        return {
            i: rand(1, 10),
            m: rand(1, 10) * 1024,
            r: rand(1, 2),
            c: rand(1, 2),
        };
    }

    private async encryptData(
        data: string,
    ): Promise<{ i: string; p: string; c: KASConfig }> {
        const config = this.generateRandomKASConfig();
        const kas = new Argon2({
            iterations: config.i,
            memorySize: config.m,
            recursionDepth: config.r,
            chaosRounds: config.c,
        });

        const encrypt = new Cipher();

        const kasHash = await kas.hash(data);

        const encryptedData = encrypt.encrypt(data, kasHash);

        return {
            i: encryptedData,
            p: kasHash,
            c: config,
        };
    }

    public async ProtectedDeviceId(): Promise<{
        i: string;
        p: string;
        c: KASConfig;
    }> {
        const fp = new Fingerprint();
        const fingerprint = await fp.DeviceProperties();
        if (!fingerprint || typeof fingerprint !== "object") {
            throw new Error("Invalid device fingerprint");
        }
        const dataString = JSON.stringify(fingerprint);
        if (dataString.length < 100) {
            throw new Error("Insufficient fingerprint data");
        }
        const encryptedData = await this.encryptData(dataString);
        return encryptedData;
    }
}

export default PassFingerprint;
