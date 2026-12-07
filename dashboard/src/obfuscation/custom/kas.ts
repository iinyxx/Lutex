class Argon2 {
    private readonly iterations: number;
    private readonly memorySize: number;
    private readonly saltLength: number;
    private readonly chaosRounds: number;
    private readonly recursionDepth: number;

    constructor(
        options: {
            iterations?: number;
            memorySize?: number;
            saltLength?: number;
            chaosRounds?: number;
            recursionDepth?: number;
        } = {},
    ) {
        this.iterations = options.iterations || 1_000_000;
        this.memorySize = options.memorySize || 10 * 1024 * 1024;
        this.saltLength = options.saltLength || 64;
        this.chaosRounds = options.chaosRounds || 7;
        this.recursionDepth = options.recursionDepth || 5;
    }

    async hash(password: string): Promise<string> {
        const salt = this.generateQuantumSalt(this.saltLength);
        let key = this.hyperStretch(password, salt);

        for (let i = 0; i < this.recursionDepth; i++) {
            key = this.memoryAbyss(key, salt);
            key = this.temporalVortex(key, salt);
            key = this.recursiveEntanglement(key, salt, i);
        }

        const finalHash = this.quantumCollapse(key);
        return `${salt.toString("hex")}:${finalHash.toString("hex")}`;
    }

    async verify(storedHash: string, password: string): Promise<boolean> {
        try {
            const [saltHex, originalHash] = storedHash.split(":");
            const salt = Buffer.from(saltHex, "hex");

            let key = this.hyperStretch(password, salt);

            for (let i = 0; i < this.recursionDepth; i++) {
                key = this.memoryAbyss(key, salt);
                key = this.temporalVortex(key, salt);
                key = this.recursiveEntanglement(key, salt, i);
            }

            const computedHash = this.quantumCollapse(key);
            return this.constantTimeCompare(
                computedHash,
                Buffer.from(originalHash, "hex"),
            );
        } catch (err) {
            console.error(err);
            return false;
        }
    }

    private hyperStretch(password: string, salt: Buffer): Buffer {
        let state = Buffer.concat([
            Buffer.from(password) as Buffer,
            salt as Buffer,
        ]) as Buffer;

        for (let i = 0; i < this.iterations; i++) {
            state = this.chaoticFold(state, salt) as Buffer;
            state = this.fractalExpand(state) as Buffer;
            if (i % this.chaosRounds === 0) {
                state = this.quantumEntangle(state, salt) as Buffer;
            }
        }

        return state;
    }

    private memoryAbyss(seed: Buffer, salt: Buffer): Buffer {
        const abyss = Buffer.alloc(this.memorySize);
        let vortex = seed;

        for (let i = 0; i < abyss.length; i++) {
            abyss[i] = vortex[i % vortex.length] ^ salt[i % salt.length];
            vortex = this.chaoticSwirl(vortex);
            abyss[i] = (abyss[i] * 0x1f3) ^ (i % 0xff);

            if (i >= 1024) abyss[i] ^= abyss[i - 1024];
        }

        for (let i = abyss.length - 1; i >= 0; i--) {
            abyss[i] = (abyss[i] + abyss[(i * 7919) % abyss.length]) % 256;
            abyss[i] ^= salt[i % salt.length] * (i % 7);
        }

        return this.fractalCompress(abyss);
    }

    private temporalVortex(state: Buffer, salt: Buffer): Buffer {
        let vortex = state;

        for (let t = 0; t < 13; t++) {
            const shadow = Buffer.alloc(vortex.length);

            for (let i = 0; i < vortex.length; i++) {
                shadow[i] = vortex[(i + t) % vortex.length];
                shadow[i] ^= salt[(i * t) % salt.length];
                shadow[i] =
                    (shadow[i] << (t % 7)) | (shadow[i] >> (8 - (t % 7)));
            }

            vortex = this.chaoticMerge(vortex, shadow);
        }

        return vortex;
    }

    private quantumEntangle(state: Buffer, salt: Buffer): Buffer {
        const entangled = Buffer.alloc(state.length * 2) as Buffer;

        for (let i = 0; i < state.length; i++) {
            entangled[i * 2] = state[i] ^ salt[i % salt.length];
            entangled[i * 2 + 1] = (state[i] + salt[i % salt.length]) % 256;
            entangled[i * 2] =
                (entangled[i * 2] << 4) | (entangled[i * 2] >> 4);
            entangled[i * 2 + 1] ^= (i * 0x11) % 0xff;
        }

        return this.chaoticFold(entangled, salt) as Buffer;
    }

    private quantumCollapse(state: Buffer): Buffer {
        const singularity = Buffer.alloc(64);

        for (let i = 0; i < state.length; i++) {
            const pos = (i * 3571) % singularity.length;
            singularity[pos] ^= state[i];
            singularity[pos] = (singularity[pos] * 0x9e) % 0xff;
            singularity[pos] =
                (singularity[pos] << 3) | (singularity[pos] >> 5);
        }

        return this.hyperspaceCompression(singularity);
    }

    private chaoticFold(state: Buffer, salt: Buffer): Buffer {
        const folded = Buffer.alloc(state.length / 2);

        for (let i = 0; i < folded.length; i++) {
            folded[i] = state[i] ^ state[state.length - 1 - i];
            folded[i] += salt[(i * 3) % salt.length];
            folded[i] = (folded[i] << 5) | (folded[i] >> 3);
        }

        return folded as Buffer;
    }

    private fractalExpand(state: Buffer): Buffer {
        const expanded = Buffer.alloc(state.length * 2) as Buffer;

        for (let i = 0; i < state.length; i++) {
            expanded[i * 2] = state[i] ^ 0x5a;
            expanded[i * 2 + 1] = (state[i] + 0xa5) % 0x100;
            expanded[i * 2] = (expanded[i * 2] << 2) ^ (expanded[i * 2] >> 6);
            expanded[i * 2 + 1] ^= i % 0xff;
        }

        return expanded as Buffer;
    }

    private chaoticSwirl(state: Buffer): Buffer {
        const vortex = Buffer.alloc(state.length);
        const rotate = (v: number, n: number) => (v << n) | (v >> (8 - n));

        for (let i = 0; i < state.length; i++) {
            vortex[i] = rotate(state[i], (i % 7) + 1);
            vortex[i] ^= vortex[(i + 1) % vortex.length];
            vortex[i] += (i * 0x11) % 0xff;
        }

        return vortex;
    }

    private recursiveEntanglement(
        state: Buffer,
        salt: Buffer,
        depth: number,
    ): Buffer {
        if (depth <= 0) return state;

        const shadow = this.quantumEntangle(state, salt);
        const twisted = this.temporalVortex(shadow, salt);
        return this.recursiveEntanglement(twisted, salt, depth - 1);
    }

    private hyperspaceCompression(state: Buffer): Buffer {
        const compressed = Buffer.alloc(64);

        for (let i = 0; i < state.length; i++) {
            const pos = (i * 9973) % compressed.length;
            compressed[pos] ^= state[i];
            compressed[pos] = (compressed[pos] * 0x9d) % 0xff;
            compressed[pos] = (compressed[pos] << 1) | (compressed[pos] >> 7);
        }

        return this.chaoticSwirl(compressed);
    }

    private chaoticMerge(a: Buffer, b: Buffer): Buffer {
        const merged = Buffer.alloc(a.length);

        for (let i = 0; i < merged.length; i++) {
            merged[i] =
                (a[i] ^ b[i]) + (a[(i + 1) % a.length] & b[(i + 2) % b.length]);
            merged[i] = (merged[i] << 4) | (merged[i] >> 4);
            merged[i] ^= (i * 0x1f) % 0xff;
        }

        return merged;
    }

    private fractalCompress(state: Buffer): Buffer {
        const compressed = Buffer.alloc(64);

        for (let i = 0; i < state.length; i++) {
            const pos = (i * 17) % compressed.length;
            compressed[pos] ^= state[i];
            compressed[pos] = (compressed[pos] * 0x3d) % 0xff;
            compressed[pos] = (compressed[pos] << 2) | (compressed[pos] >> 6);
        }

        return compressed;
    }

    private generateQuantumSalt(length: number): Buffer {
        const salt = Buffer.alloc(length);
        let seed = Date.now();

        for (let i = 0; i < length; i++) {
            seed = (seed * 0x343fd + 0x269ec3) % 0x100000000;
            salt[i] = (seed ^ (seed >> 16)) % 0x100;
            salt[i] = (salt[i] << 4) | (salt[i] >> 4);
            salt[i] ^= (i * 0x11) % 0xff;
        }

        return salt;
    }

    private constantTimeCompare(a: Buffer, b: Buffer): boolean {
        if (a.length !== b.length) return false;
        let diff = 0;

        for (let i = 0; i < a.length; i++) {
            diff |= a[i] ^ b[i];
        }

        return diff === 0;
    }
}

export default Argon2;
