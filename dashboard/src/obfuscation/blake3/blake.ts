"use strict";

import { anumber, aexists, aoutput } from "./assert";
import {
    Hash,
    toBytes,
    u32,
    byteSwap32,
    byteSwapIfBE,
    isLE,
} from "./essentials";

export const SIGMA = new Uint8Array([
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 14, 10, 4, 8, 9, 15,
    13, 6, 1, 12, 0, 2, 11, 7, 5, 3, 11, 8, 12, 0, 5, 2, 15, 13, 10, 14, 3, 6,
    7, 1, 9, 4, 7, 9, 3, 1, 13, 12, 11, 14, 2, 6, 5, 10, 4, 0, 15, 8, 9, 0, 5,
    7, 2, 4, 10, 15, 14, 1, 11, 12, 6, 8, 3, 13, 2, 12, 6, 10, 0, 11, 8, 3, 4,
    13, 7, 5, 15, 14, 1, 9, 12, 5, 1, 15, 14, 13, 4, 10, 0, 7, 6, 3, 9, 2, 8,
    11, 13, 11, 7, 14, 12, 1, 3, 9, 5, 0, 15, 4, 8, 6, 2, 10, 6, 15, 14, 9, 11,
    3, 0, 8, 12, 2, 13, 7, 1, 4, 10, 5, 10, 2, 8, 4, 7, 6, 1, 5, 15, 11, 9, 14,
    3, 12, 13, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 14, 10,
    4, 8, 9, 15, 13, 6, 1, 12, 0, 2, 11, 7, 5, 3, 11, 8, 12, 0, 5, 2, 15, 13,
    10, 14, 3, 6, 7, 1, 9, 4, 7, 9, 3, 1, 13, 12, 11, 14, 2, 6, 5, 10, 4, 0, 15,
    8, 9, 0, 5, 7, 2, 4, 10, 15, 14, 1, 11, 12, 6, 8, 3, 13, 2, 12, 6, 10, 0,
    11, 8, 3, 4, 13, 7, 5, 15, 14, 1, 9,
]);
export interface BlakeOpts {
    dkLen?: number;
    key?: Uint8Array;
    salt?: Uint8Array;
    personalization?: Uint8Array;
}

interface BlakeOptions {
    key?: Uint8Array;
    salt?: Uint8Array;
    personalization?: Uint8Array;
}

export abstract class BLAKE extends Hash<BLAKE> {
    blockLen: number;
    outputLen: number;
    length: number;
    pos: number;
    finished: boolean;
    destroyed: boolean;
    buffer: Uint8Array;
    buffer32: Uint32Array;

    constructor(
        blockLen: number,
        outputLen: number,
        opts: BlakeOptions = {},
        keyLen?: number,
        saltLen?: number,
        persLen?: number,
    ) {
        super();
        this.blockLen = blockLen;
        this.outputLen = outputLen;
        this.length = 0;
        this.pos = 0;
        this.finished = false;
        this.destroyed = false;

        anumber(blockLen);
        anumber(outputLen);
        if (keyLen !== undefined) anumber(keyLen);
        if (saltLen !== undefined) anumber(saltLen);
        if (persLen !== undefined) anumber(persLen);

        if (outputLen < 0 || (keyLen !== undefined && outputLen > keyLen))
            throw new Error("outputLen bigger than keyLen");

        if (
            opts.key !== undefined &&
            (opts.key.length < 1 ||
                (keyLen !== undefined && opts.key.length > keyLen))
        )
            throw new Error("key length must be undefined or 1.." + keyLen);

        if (
            opts.salt !== undefined &&
            saltLen !== undefined &&
            opts.salt.length !== saltLen
        )
            throw new Error("salt must be undefined or " + saltLen);

        if (
            opts.personalization !== undefined &&
            persLen !== undefined &&
            opts.personalization.length !== persLen
        )
            throw new Error("personalization must be undefined or " + persLen);

        this.buffer = new Uint8Array(blockLen);
        this.buffer32 = u32(this.buffer);
    }

    create(): BLAKE {
        const Constructor = this.constructor as new (opts: {
            dkLen: number;
        }) => BLAKE;
        return new Constructor({ dkLen: this.outputLen });
    }

    get(): Uint32Array[] {
        return [this.buffer32];
    }

    set(...args: Uint32Array[]): void {
        this.buffer32.set(args[0]);
    }

    update(data: Uint8Array | string): this {
        aexists(this);
        const { blockLen, buffer, buffer32 } = this;
        data = toBytes(data);
        const len = data.length;
        const offset = data.byteOffset;
        const buf = data.buffer;

        for (let pos = 0; pos < len;) {
            if (this.pos === blockLen) {
                if (!isLE) byteSwap32(buffer32);
                this.compress(buffer32, 0, false);
                if (!isLE) byteSwap32(buffer32);
                this.pos = 0;
            }

            const take = Math.min(blockLen - this.pos, len - pos);
            const dataOffset = offset + pos;

            if (take === blockLen && !(dataOffset % 4) && pos + take < len) {
                const data32 = new Uint32Array(
                    buf,
                    dataOffset,
                    Math.floor((len - pos) / 4),
                );
                if (!isLE) byteSwap32(data32);
                for (
                    let pos32 = 0;
                    pos + blockLen < len;
                    pos32 += buffer32.length, pos += blockLen
                ) {
                    this.length += blockLen;
                    this.compress(data32, pos32, false);
                }
                if (!isLE) byteSwap32(data32);
                continue;
            }

            buffer.set(data.subarray(pos, pos + take), this.pos);
            this.pos += take;
            this.length += take;
            pos += take;
        }

        return this;
    }

    digestInto(out: Uint8Array): void {
        aexists(this);
        aoutput(out, this);

        const { pos, buffer32 } = this;
        this.finished = true;

        this.buffer.subarray(pos).fill(0);
        if (!isLE) byteSwap32(buffer32);
        this.compress(buffer32, 0, true);
        if (!isLE) byteSwap32(buffer32);

        const out32 = u32(out);
        this.get()[0].forEach((v, i) => (out32[i] = byteSwapIfBE(v)));
    }

    digest(): Uint8Array {
        const { buffer, outputLen } = this;
        this.digestInto(buffer);
        const res = buffer.slice(0, outputLen);
        this.destroy();
        return res;
    }

    _cloneInto(to?: this): this {
        const { buffer, length, finished, destroyed, outputLen, pos } = this;
        if (!to) {
            const Constructor = this.constructor as new (opts: {
                dkLen: number;
            }) => this;
            to = new Constructor({ dkLen: outputLen });
        }

        to.set(...this.get());
        to.length = length;
        to.finished = finished;
        to.destroyed = destroyed;
        to.outputLen = outputLen;
        to.buffer.set(buffer);
        to.pos = pos;

        return to;
    }

    abstract compress(data: Uint32Array, offset: number, isLast: boolean): void;
}
