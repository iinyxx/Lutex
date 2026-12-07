import { BLAKE, type BlakeOpts, SIGMA } from "./blake";
import { fromBig } from "./u64";
import {
    byteSwapIfBE,
    type CHashO,
    rotr,
    toBytes,
    u32,
    wrapConstructorWithOpts,
} from "./essentials";

export const B2S_IV: Uint32Array = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    0x1f83d9ab, 0x5be0cd19,
]);

type Num4 = { a: number; b: number; c: number; d: number };
type Num16 = {
    v0: number;
    v1: number;
    v2: number;
    v3: number;
    v4: number;
    v5: number;
    v6: number;
    v7: number;
    v8: number;
    v9: number;
    v10: number;
    v11: number;
    v12: number;
    v13: number;
    v14: number;
    v15: number;
};

export function G1s(
    a: number,
    b: number,
    c: number,
    d: number,
    x: number,
): Num4 {
    a = (a + b + x) | 0;
    d = rotr(d ^ a, 16);
    c = (c + d) | 0;
    b = rotr(b ^ c, 12);
    return { a, b, c, d };
}

export function G2s(
    a: number,
    b: number,
    c: number,
    d: number,
    x: number,
): Num4 {
    a = (a + b + x) | 0;
    d = rotr(d ^ a, 8);
    c = (c + d) | 0;
    b = rotr(b ^ c, 7);
    return { a, b, c, d };
}

export function compress(
    s: Uint8Array,
    offset: number,
    msg: Uint32Array,
    rounds: number,
    v0: number,
    v1: number,
    v2: number,
    v3: number,
    v4: number,
    v5: number,
    v6: number,
    v7: number,
    v8: number,
    v9: number,
    v10: number,
    v11: number,
    v12: number,
    v13: number,
    v14: number,
    v15: number,
): Num16 {
    let j = 0;
    for (let i = 0; i < rounds; i++) {
        ({
            a: v0,
            b: v4,
            c: v8,
            d: v12,
        } = G1s(v0, v4, v8, v12, msg[offset + s[j++]]));
        ({
            a: v0,
            b: v4,
            c: v8,
            d: v12,
        } = G2s(v0, v4, v8, v12, msg[offset + s[j++]]));
        ({
            a: v1,
            b: v5,
            c: v9,
            d: v13,
        } = G1s(v1, v5, v9, v13, msg[offset + s[j++]]));
        ({
            a: v1,
            b: v5,
            c: v9,
            d: v13,
        } = G2s(v1, v5, v9, v13, msg[offset + s[j++]]));
        ({
            a: v2,
            b: v6,
            c: v10,
            d: v14,
        } = G1s(v2, v6, v10, v14, msg[offset + s[j++]]));
        ({
            a: v2,
            b: v6,
            c: v10,
            d: v14,
        } = G2s(v2, v6, v10, v14, msg[offset + s[j++]]));
        ({
            a: v3,
            b: v7,
            c: v11,
            d: v15,
        } = G1s(v3, v7, v11, v15, msg[offset + s[j++]]));
        ({
            a: v3,
            b: v7,
            c: v11,
            d: v15,
        } = G2s(v3, v7, v11, v15, msg[offset + s[j++]]));

        ({
            a: v0,
            b: v5,
            c: v10,
            d: v15,
        } = G1s(v0, v5, v10, v15, msg[offset + s[j++]]));
        ({
            a: v0,
            b: v5,
            c: v10,
            d: v15,
        } = G2s(v0, v5, v10, v15, msg[offset + s[j++]]));
        ({
            a: v1,
            b: v6,
            c: v11,
            d: v12,
        } = G1s(v1, v6, v11, v12, msg[offset + s[j++]]));
        ({
            a: v1,
            b: v6,
            c: v11,
            d: v12,
        } = G2s(v1, v6, v11, v12, msg[offset + s[j++]]));
        ({
            a: v2,
            b: v7,
            c: v8,
            d: v13,
        } = G1s(v2, v7, v8, v13, msg[offset + s[j++]]));
        ({
            a: v2,
            b: v7,
            c: v8,
            d: v13,
        } = G2s(v2, v7, v8, v13, msg[offset + s[j++]]));
        ({
            a: v3,
            b: v4,
            c: v9,
            d: v14,
        } = G1s(v3, v4, v9, v14, msg[offset + s[j++]]));
        ({
            a: v3,
            b: v4,
            c: v9,
            d: v14,
        } = G2s(v3, v4, v9, v14, msg[offset + s[j++]]));
    }
    return {
        v0,
        v1,
        v2,
        v3,
        v4,
        v5,
        v6,
        v7,
        v8,
        v9,
        v10,
        v11,
        v12,
        v13,
        v14,
        v15,
    };
}

export class BLAKE2s extends BLAKE {
    private v0 = B2S_IV[0] | 0;
    private v1 = B2S_IV[1] | 0;
    private v2 = B2S_IV[2] | 0;
    private v3 = B2S_IV[3] | 0;
    private v4 = B2S_IV[4] | 0;
    private v5 = B2S_IV[5] | 0;
    private v6 = B2S_IV[6] | 0;
    private v7 = B2S_IV[7] | 0;

    public outputLen: number;
    public blockLen: number;
    public length: number = 0;
    public destroyed: boolean = false;
    public buffer32: Uint32Array = new Uint32Array(16);

    constructor(opts: BlakeOpts = {}) {
        super(64, opts.dkLen === undefined ? 32 : opts.dkLen, opts, 32, 8, 8);
        this.outputLen = opts.dkLen === undefined ? 32 : opts.dkLen;
        this.blockLen = 64;

        const keyLength = opts.key ? opts.key.length : 0;
        this.v0 ^=
            this.outputLen | (keyLength << 8) | (0x01 << 16) | (0x01 << 24);
        if (opts.salt) {
            const salt = u32(toBytes(opts.salt));
            this.v4 ^= byteSwapIfBE(salt[0]);
            this.v5 ^= byteSwapIfBE(salt[1]);
        }
        if (opts.personalization) {
            const pers = u32(toBytes(opts.personalization));
            this.v6 ^= byteSwapIfBE(pers[0]);
            this.v7 ^= byteSwapIfBE(pers[1]);
        }
        if (opts.key) {
            const tmp = new Uint8Array(this.blockLen);
            tmp.set(toBytes(opts.key));
            this.update(tmp);
        }
    }

    public get(): Uint32Array[] {
        const { v0, v1, v2, v3, v4, v5, v6, v7 } = this;
        return [
            new Uint32Array([v0]),
            new Uint32Array([v1]),
            new Uint32Array([v2]),
            new Uint32Array([v3]),
            new Uint32Array([v4]),
            new Uint32Array([v5]),
            new Uint32Array([v6]),
            new Uint32Array([v7]),
        ];
    }

    public set(...args: Uint32Array[]): void {
        if (args.length !== 8) {
            throw new Error("Expected 8 arguments");
        }
        this.v0 = args[0][0] | 0;
        this.v1 = args[1][0] | 0;
        this.v2 = args[2][0] | 0;
        this.v3 = args[3][0] | 0;
        this.v4 = args[4][0] | 0;
        this.v5 = args[5][0] | 0;
        this.v6 = args[6][0] | 0;
        this.v7 = args[7][0] | 0;
    }

    public compress(msg: Uint32Array, offset: number, isLast: boolean): void {
        const { h, l } = fromBig(BigInt(this.length));
        const {
            v0,
            v1,
            v2,
            v3,
            v4,
            v5,
            v6,
            v7,
            v8,
            v9,
            v10,
            v11,
            v12,
            v13,
            v14,
            v15,
        } = compress(
            SIGMA,
            offset,
            msg,
            10,
            this.v0,
            this.v1,
            this.v2,
            this.v3,
            this.v4,
            this.v5,
            this.v6,
            this.v7,
            B2S_IV[0],
            B2S_IV[1],
            B2S_IV[2],
            B2S_IV[3],
            l ^ B2S_IV[4],
            h ^ B2S_IV[5],
            isLast ? ~B2S_IV[6] : B2S_IV[6],
            B2S_IV[7],
        );
        this.v0 ^= v0 ^ v8;
        this.v1 ^= v1 ^ v9;
        this.v2 ^= v2 ^ v10;
        this.v3 ^= v3 ^ v11;
        this.v4 ^= v4 ^ v12;
        this.v5 ^= v5 ^ v13;
        this.v6 ^= v6 ^ v14;
        this.v7 ^= v7 ^ v15;
    }

    public update(data: Uint8Array): this {
        const paddedLength = Math.ceil(data.byteLength / 4) * 4;
        const paddedBuffer = new ArrayBuffer(paddedLength);
        const paddedView = new Uint8Array(paddedBuffer);

        paddedView.set(data);

        const dataUint32 = new Uint32Array(paddedBuffer);

        this.compress(dataUint32, 0, false);
        this.length += data.length;
        return this;
    }

    public digest(): Uint8Array {
        const hashValues = [
            this.v0,
            this.v1,
            this.v2,
            this.v3,
            this.v4,
            this.v5,
            this.v6,
            this.v7,
        ];
        const hashUint32 = new Uint32Array(hashValues);
        const hash = new Uint8Array(hashUint32.buffer);
        return hash.slice(0, this.outputLen);
    }

    public digestInto(out: Uint8Array): void {
        const digest = this.digest();
        out.set(digest);
    }

    public _cloneInto(to?: this): this {
        if (!to) to = new BLAKE2s() as this;
        to.set(...this.get());
        to.length = this.length;
        to.destroyed = this.destroyed;
        return to;
    }

    public clone(): BLAKE2s {
        return this._cloneInto() as BLAKE2s;
    }

    destroy(): void {
        this.destroyed = true;
        this.buffer32.fill(0);
        this.set(
            new Uint32Array([0]),
            new Uint32Array([0]),
            new Uint32Array([0]),
            new Uint32Array([0]),
            new Uint32Array([0]),
            new Uint32Array([0]),
            new Uint32Array([0]),
            new Uint32Array([0]),
        );
    }
}

export const blake2s: CHashO = /* @__PURE__ */ wrapConstructorWithOpts<
    BLAKE2s,
    BlakeOpts
>((opts) => new BLAKE2s(opts));
