class Cipher {
    private static SALT_LENGTH = 32;
    private static ROUNDS = 16;
    private static KEY_SIZE = 64;

    encrypt(plaintext: string, password: string): string {
        const salt = this.generateSalt();
        const key = this.deriveKey(password, salt);
        const processed = this.multiRoundTransform(plaintext, key, true);
        return salt + this.bytesToHex(processed);
    }

    decrypt(ciphertext: string, password: string): string {
        if (!ciphertext || !password) {
            throw new Error("Invalid decrypt parameters");
        }
        if (ciphertext.length % 2 !== 0) {
            throw new Error("Invalid ciphertext length");
        }
        const salt = ciphertext.substring(0, Cipher.SALT_LENGTH);
        const data = this.hexToBytes(ciphertext.substring(Cipher.SALT_LENGTH));
        const key = this.deriveKey(password, salt);
        return this.bytesToString(this.multiRoundTransform(data, key, false));
    }

    private generateSalt(): string {
        const bytes = Array.from({ length: Cipher.SALT_LENGTH / 2 }, () =>
            Math.floor(Math.random() * 256),
        );
        return this.bytesToHex(bytes);
    }

    private deriveKey(password: string, salt: string): number[] {
        const passwordBytes = this.stringToBytes(password);
        const saltBytes = this.hexToBytes(salt);
        let keyMaterial = passwordBytes.concat(saltBytes);

        for (let i = 0; i < 1000; i++) {
            keyMaterial = this.permuteArray(
                this.xorTransform(
                    this.bitShiftTransform(keyMaterial),
                    this.pseudoRandomArray(keyMaterial.length, keyMaterial),
                ),
                keyMaterial,
            );
        }
        return keyMaterial.slice(0, Cipher.KEY_SIZE);
    }

    private multiRoundTransform(
        data: string | number[],
        key: number[],
        encrypt: boolean,
    ): number[] {
        let bytes = typeof data === "string" ? this.stringToBytes(data) : data;

        for (let round = 0; round < Cipher.ROUNDS; round++) {
            bytes = encrypt
                ? this.encryptRound(bytes, key, round)
                : this.decryptRound(bytes, key, Cipher.ROUNDS - 1 - round);
        }
        return bytes;
    }

    private encryptRound(
        bytes: number[],
        key: number[],
        round: number,
    ): number[] {
        bytes = this.xorTransform(bytes, this.roundKey(key, round));
        bytes = this.substituteBytes(bytes, key);
        bytes = this.permuteArray(bytes, key);
        bytes = this.bitShiftTransform(bytes);
        return bytes;
    }

    private decryptRound(
        bytes: number[],
        key: number[],
        round: number,
    ): number[] {
        bytes = this.inverseBitShiftTransform(bytes);
        bytes = this.inversePermuteArray(bytes, key);
        bytes = this.inverseSubstituteBytes(bytes, key);
        bytes = this.xorTransform(bytes, this.roundKey(key, round));
        return bytes;
    }

    private substituteBytes(bytes: number[], key: number[]): number[] {
        return bytes.map((b, i) => (b ^ (key[i % key.length] + i)) % 256);
    }

    private inverseSubstituteBytes(bytes: number[], key: number[]): number[] {
        return bytes.map((b, i) => (b ^ (key[i % key.length] + i)) % 256);
    }

    private permuteArray(arr: number[], key: number[]): number[] {
        const result = [...arr];
        for (let i = 0; i < arr.length; i++) {
            const target = (key[i % key.length] + i) % arr.length;
            [result[i], result[target]] = [result[target], result[i]];
        }
        return result;
    }

    private inversePermuteArray(arr: number[], key: number[]): number[] {
        const result = [...arr];
        for (let i = arr.length - 1; i >= 0; i--) {
            const target = (key[i % key.length] + i) % arr.length;
            [result[i], result[target]] = [result[target], result[i]];
        }
        return result;
    }

    private bitShiftTransform(bytes: number[]): number[] {
        return bytes.map((b) => ((b << 3) | (b >> 5)) & 0xff);
    }

    private inverseBitShiftTransform(bytes: number[]): number[] {
        return bytes.map((b) => ((b >> 3) | (b << 5)) & 0xff);
    }

    private xorTransform(data: number[], key: number[]): number[] {
        return data.map((b, i) => b ^ key[i % key.length]);
    }

    private roundKey(key: number[], round: number): number[] {
        return Array.from(
            { length: Cipher.KEY_SIZE },
            (_, i) => (key[i] + round * 7 + i * 11) % 256,
        );
    }

    private pseudoRandomArray(length: number, seed: number[]): number[] {
        return Array.from(
            { length },
            (_, i) =>
                (seed.reduce((a, b) => a + b, i) * 214013 + 2531011) % 256,
        );
    }

    private stringToBytes(str: string): number[] {
        return Array.from(new TextEncoder().encode(str));
    }

    private bytesToString(bytes: number[]): string {
        return new TextDecoder().decode(new Uint8Array(bytes));
    }

    private bytesToHex(bytes: number[]): string {
        return bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
    }

    private hexToBytes(hex: string): number[] {
        return hex.match(/.{1,2}/g)?.map((b) => parseInt(b, 16)) || [];
    }
}

export default Cipher;
