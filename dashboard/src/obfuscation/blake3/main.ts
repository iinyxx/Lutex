import { abytes, aexists, anumber, aoutput } from "./assert";
import { BLAKE } from "./blake";
import { fromBig } from "./u64";
import { B2S_IV, compress } from "./blake2s";
import {
    byteSwap32,
    type CHashXO,
    type HashXOF,
    type Input,
    isLE,
    toBytes,
    u32,
    u8,
    wrapXOFConstructorWithOpts,
} from "./essentials";

// Flag bitset
const enum B3_Flags {
    CHUNK_START = 1 << 0,
    CHUNK_END = 1 << 1,
    PARENT = 1 << 2,
    ROOT = 1 << 3,
    KEYED_HASH = 1 << 4,
    DERIVE_KEY_CONTEXT = 1 << 5,
    DERIVE_KEY_MATERIAL = 1 << 6,
}

const SIGMA: Uint8Array = (() => {
    const Id = Array.from({ length: 16 }, (_, i) => i);
    const permute = (arr: number[]) =>
        [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8].map(
            (i) => arr[i],
        );
    const res: number[] = [];
    for (let i = 0, v = Id; i < 7; i++, v = permute(v)) res.push(...v);
    return Uint8Array.from(res);
})();

export type Blake3Opts = { dkLen?: number; key?: Input; context?: Input };

export class BLAKE3 extends BLAKE implements HashXOF<BLAKE3> {
    compress(data: Uint32Array, _offset: number, isLast: boolean): void {
        const { state: s, flags } = this;
        const blockFlags = flags | (isLast ? B3_Flags.CHUNK_END : 0);
        if (!isLE) byteSwap32(data);
        // prettier-ignore
        const { v0, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14, v15 } =
            compress(
                SIGMA, 0, data, 7,
                s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7],
                B2S_IV[0], B2S_IV[1], B2S_IV[2], B2S_IV[3], 0, 0, this.chunkPos, blockFlags
            );
        s[0] ^= v0 ^ v8;
        s[1] ^= v1 ^ v9;
        s[2] ^= v2 ^ v10;
        s[3] ^= v3 ^ v11;
        s[4] ^= v4 ^ v12;
        s[5] ^= v5 ^ v13;
        s[6] ^= v6 ^ v14;
        s[7] ^= v7 ^ v15;
        if (!isLE) byteSwap32(data);
        this.chunkPos++;
    }

    private IV: Uint32Array;
    public outputLen: number;
    private flags = 0;
    private state: Uint32Array;
    private chunkPos = 0;
    private chunksDone = 0;
    private stack: Uint32Array[] = [];
    // Output
    private posOut = 0;
    private bufferOut32 = new Uint32Array(16);
    private bufferOut: Uint8Array;
    private chunkOut = 0;
    private enableXOF = true;

    constructor(opts: Blake3Opts = {}, flags = 0) {
        super(
            64,
            opts.dkLen === undefined ? 32 : opts.dkLen,
            {},
            Number.MAX_SAFE_INTEGER,
            0,
            0,
        );
        this.outputLen = opts.dkLen === undefined ? 32 : opts.dkLen;
        anumber(this.outputLen);
        if (opts.key !== undefined && opts.context !== undefined)
            throw new Error(
                "Blake3: only key or context can be specified at same time",
            );
        else if (opts.key !== undefined) {
            const key = toBytes(opts.key).slice();
            if (key.length !== 32)
                throw new Error("Blake3: key should be 32 byte");
            this.IV = u32(key);
            if (!isLE) byteSwap32(this.IV);
            this.flags = flags | B3_Flags.KEYED_HASH;
        } else if (opts.context !== undefined) {
            const context_key = new BLAKE3(
                { dkLen: 32 },
                B3_Flags.DERIVE_KEY_CONTEXT,
            )
                .update(toBytes(opts.context))
                .digest();
            this.IV = u32(context_key);
            if (!isLE) byteSwap32(this.IV);
            this.flags = flags | B3_Flags.DERIVE_KEY_MATERIAL;
        } else {
            this.IV = B2S_IV.slice();
            this.flags = flags;
        }
        this.state = this.IV.slice();
        this.bufferOut = u8(this.bufferOut32);
    }

    update(data: Uint8Array): this {
        for (let i = 0; i < data.length; i += this.blockLen) {
            const block = data.slice(i, i + this.blockLen);
            const block32 = u32(block);
            this.compress(block32, 0, false);
            this.pos += block.length;
        }
        return this;
    }

    clone(): BLAKE3 {
        return this._cloneInto();
    }

    _cloneInto(to?: this): this {
        to = super._cloneInto(to) as this;
        const {
            IV,
            flags,
            state,
            chunkPos,
            posOut,
            chunkOut,
            stack,
            chunksDone,
        } = this;
        if (to) {
            to.state.set(state.slice());
            to.stack = stack.map((i) => Uint32Array.from(i));
            to.IV.set(IV);
            to.flags = flags;
            to.chunkPos = chunkPos;
            to.chunksDone = chunksDone;
            to.posOut = posOut;
            to.chunkOut = chunkOut;
            to.enableXOF = this.enableXOF;
            to.bufferOut32.set(this.bufferOut32);
        }
        return to as this;
    }

    destroy(): void {
        this.destroyed = true;
        this.state.fill(0);
        this.buffer32.fill(0);
        this.IV.fill(0);
        this.bufferOut32.fill(0);
        for (const i of this.stack) i.fill(0);
    }

    private b2CompressOut() {
        const { state: s, pos, flags, buffer32, bufferOut32: out32 } = this;
        const { h, l } = fromBig(BigInt(this.chunkOut++));
        if (!isLE) byteSwap32(buffer32);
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
            0,
            buffer32,
            7,
            s[0],
            s[1],
            s[2],
            s[3],
            s[4],
            s[5],
            s[6],
            s[7],
            B2S_IV[0],
            B2S_IV[1],
            B2S_IV[2],
            B2S_IV[3],
            l,
            h,
            pos,
            flags,
        );
        out32[0] = v0 ^ v8;
        out32[1] = v1 ^ v9;
        out32[2] = v2 ^ v10;
        out32[3] = v3 ^ v11;
        out32[4] = v4 ^ v12;
        out32[5] = v5 ^ v13;
        out32[6] = v6 ^ v14;
        out32[7] = v7 ^ v15;
        out32[8] = s[0] ^ v8;
        out32[9] = s[1] ^ v9;
        out32[10] = s[2] ^ v10;
        out32[11] = s[3] ^ v11;
        out32[12] = s[4] ^ v12;
        out32[13] = s[5] ^ v13;
        out32[14] = s[6] ^ v14;
        out32[15] = s[7] ^ v15;
        if (!isLE) {
            byteSwap32(buffer32);
            byteSwap32(out32);
        }
        this.posOut = 0;
    }
    protected finish(): void {
        if (this.finished) return;
        this.finished = true;
        // Padding
        this.buffer.fill(0, this.pos);
        // Process last chunk
        let flags = this.flags | B3_Flags.ROOT;
        if (this.stack.length) {
            flags |= B3_Flags.PARENT;
            if (!isLE) byteSwap32(this.buffer32);
            this.compress(this.buffer32, 0, true);
            if (!isLE) byteSwap32(this.buffer32);
            this.chunksDone = 0;
            this.pos = this.blockLen;
        } else {
            flags |=
                (!this.chunkPos ? B3_Flags.CHUNK_START : 0) |
                B3_Flags.CHUNK_END;
        }
        this.flags = flags;
        this.b2CompressOut();
    }
    private writeInto(out: Uint8Array) {
        aexists(this, false);
        abytes(out);
        this.finish();
        const { blockLen, bufferOut } = this;
        for (let pos = 0, len = out.length; pos < len;) {
            if (this.posOut >= blockLen) this.b2CompressOut();
            const take = Math.min(blockLen - this.posOut, len - pos);
            out.set(bufferOut.subarray(this.posOut, this.posOut + take), pos);
            this.posOut += take;
            pos += take;
        }
        return out;
    }
    xofInto(out: Uint8Array): Uint8Array {
        if (!this.enableXOF)
            throw new Error("XOF is not possible after digest call");
        return this.writeInto(out);
    }
    xof(bytes: number): Uint8Array {
        anumber(bytes);
        return this.xofInto(new Uint8Array(bytes));
    }
    digestInto(out: Uint8Array): Uint8Array {
        aoutput(out, this);
        if (this.finished) throw new Error("digest() was already called");
        this.enableXOF = false;
        this.writeInto(out);
        this.destroy();
        return out;
    }
    digest(): Uint8Array {
        return this.digestInto(new Uint8Array(this.outputLen));
    }
}

export const blake3: CHashXO = /* @__PURE__ */ wrapXOFConstructorWithOpts<
    BLAKE3,
    Blake3Opts
>((opts) => new BLAKE3(opts));
