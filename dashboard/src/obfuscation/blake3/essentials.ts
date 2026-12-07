import { abytes } from "./assert";
import * as crypto from "crypto";

export function isBytes(a: unknown): a is Uint8Array {
    return (
        a instanceof Uint8Array ||
        (ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array")
    );
}

export type TypedArray =
    | Int8Array
    | Uint8ClampedArray
    | Uint8Array
    | Uint16Array
    | Int16Array
    | Uint32Array
    | Int32Array;

export function u8(arr: TypedArray): Uint8Array {
    return new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
}
export function u32(arr: TypedArray): Uint32Array {
    return new Uint32Array(
        arr.buffer,
        arr.byteOffset,
        Math.floor(arr.byteLength / 4),
    );
}

export function createView(arr: TypedArray): DataView {
    return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}

export function rotr(word: number, shift: number): number {
    return (word << (32 - shift)) | (word >>> shift);
}
export function rotl(word: number, shift: number): number {
    return (word << shift) | ((word >>> (32 - shift)) >>> 0);
}

export const isLE: boolean = /* @__PURE__ */ (() =>
    new Uint8Array(new Uint32Array([0x11223344]).buffer)[0] === 0x44)();
export function byteSwap(word: number): number {
    return (
        ((word << 24) & 0xff000000) |
        ((word << 8) & 0xff0000) |
        ((word >>> 8) & 0xff00) |
        ((word >>> 24) & 0xff)
    );
}
export const byteSwapIfBE: (n: number) => number = isLE
    ? (n: number) => n
    : (n: number) => byteSwap(n);

export function byteSwap32(arr: Uint32Array): void {
    for (let i = 0; i < arr.length; i++) {
        arr[i] = byteSwap(arr[i]);
    }
}

const hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) =>
    i.toString(16).padStart(2, "0"),
);

export function bytesToHex(bytes: Uint8Array): string {
    abytes(bytes);
    // pre-caching improves the speed 6x
    let hex = "";
    for (let i = 0; i < bytes.length; i++) {
        hex += hexes[bytes[i]];
    }
    return hex;
}

const asciis = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 } as const;
function asciiToBase16(ch: number): number | undefined {
    if (ch >= asciis._0 && ch <= asciis._9) return ch - asciis._0; // '2' => 50-48
    if (ch >= asciis.A && ch <= asciis.F) return ch - (asciis.A - 10); // 'B' => 66-(65-10)
    if (ch >= asciis.a && ch <= asciis.f) return ch - (asciis.a - 10); // 'b' => 98-(97-10)
    return;
}

export function hexToBytes(hex: string): Uint8Array {
    if (typeof hex !== "string")
        throw new Error("hex string expected, got " + typeof hex);
    const hl = hex.length;
    const al = hl / 2;
    if (hl % 2)
        throw new Error(
            "hex string expected, got unpadded hex of length " + hl,
        );
    const array = new Uint8Array(al);
    for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
        const n1 = asciiToBase16(hex.charCodeAt(hi));
        const n2 = asciiToBase16(hex.charCodeAt(hi + 1));
        if (n1 === undefined || n2 === undefined) {
            const char = hex[hi] + hex[hi + 1];
            throw new Error(
                'hex string expected, got non-hex character "' +
                    char +
                    '" at index ' +
                    hi,
            );
        }
        array[ai] = n1 * 16 + n2;
    }
    return array;
}

export const nextTick = async (): Promise<void> => {};

export async function asyncLoop(
    iters: number,
    tick: number,
    cb: (i: number) => void,
): Promise<void> {
    let ts = Date.now();
    for (let i = 0; i < iters; i++) {
        cb(i);
        const diff = Date.now() - ts;
        if (diff >= 0 && diff < tick) continue;
        await nextTick();
        ts += diff;
    }
}

declare const TextEncoder: {
    new (): {
        encode(input?: string): Uint8Array;
    };
};

export function utf8ToBytes(str: string): Uint8Array {
    if (typeof str !== "string")
        throw new Error("utf8ToBytes expected string, got " + typeof str);
    return new Uint8Array(new TextEncoder().encode(str));
}

export type Input = Uint8Array | string;

export function toBytes(data: Input): Uint8Array {
    if (typeof data === "string") data = utf8ToBytes(data);
    abytes(data);
    return data;
}

export function concatBytes(...arrays: Uint8Array[]): Uint8Array {
    let sum = 0;
    for (let i = 0; i < arrays.length; i++) {
        const a = arrays[i];
        abytes(a);
        sum += a.length;
    }
    const res = new Uint8Array(sum);
    for (let i = 0, pad = 0; i < arrays.length; i++) {
        const a = arrays[i];
        res.set(a, pad);
        pad += a.length;
    }
    return res;
}

export abstract class Hash<T extends Hash<T>> {
    abstract blockLen: number; // Bytes per block
    abstract outputLen: number; // Bytes in output
    abstract update(buf: Input): this;
    // Writes digest into buf
    abstract digestInto(buf: Uint8Array): void;
    abstract digest(): Uint8Array;

    abstract destroy(): void;

    abstract _cloneInto(to?: T): T;
    clone(): T {
        return this._cloneInto();
    }
}

export type HashXOF<T extends Hash<T>> = Hash<T> & {
    xof(bytes: number): Uint8Array;
    xofInto(buf: Uint8Array): Uint8Array;
};

type EmptyObj = object;
export function checkOpts<T1 extends EmptyObj, T2 extends EmptyObj>(
    defaults: T1,
    opts?: T2,
): T1 & T2 {
    if (opts !== undefined && {}.toString.call(opts) !== "[object Object]")
        throw new Error("Options should be object or undefined");
    const merged = Object.assign(defaults, opts);
    return merged as T1 & T2;
}

export type CHash = ReturnType<typeof wrapConstructor>;
export type CHashO = ReturnType<typeof wrapConstructorWithOpts>;
export type CHashXO = ReturnType<typeof wrapXOFConstructorWithOpts>;

export function wrapConstructor<T extends Hash<T>>(
    hashCons: () => Hash<T>,
): {
    (msg: Input): Uint8Array;
    outputLen: number;
    blockLen: number;
    create(): Hash<T>;
} {
    const hashC = (msg: Input): Uint8Array =>
        hashCons().update(toBytes(msg)).digest();
    const tmp = hashCons();
    hashC.outputLen = tmp.outputLen;
    hashC.blockLen = tmp.blockLen;
    hashC.create = () => hashCons();
    return hashC;
}

export function wrapConstructorWithOpts<H extends Hash<H>, T extends object>(
    hashCons: (opts?: T) => Hash<H>,
): {
    (msg: Input, opts?: T): Uint8Array;
    outputLen: number;
    blockLen: number;
    create(opts: T): Hash<H>;
} {
    const hashC = (msg: Input, opts?: T): Uint8Array =>
        hashCons(opts).update(toBytes(msg)).digest();
    const tmp = hashCons({} as T);
    hashC.outputLen = tmp.outputLen;
    hashC.blockLen = tmp.blockLen;
    hashC.create = (opts: T) => hashCons(opts);
    return hashC;
}

export function wrapXOFConstructorWithOpts<
    H extends HashXOF<H>,
    T extends object,
>(
    hashCons: (opts?: T) => HashXOF<H>,
): {
    (msg: Input, opts?: T): Uint8Array;
    outputLen: number;
    blockLen: number;
    create(opts: T): HashXOF<H>;
} {
    const hashC = (msg: Input, opts?: T): Uint8Array =>
        hashCons(opts).update(toBytes(msg)).digest();
    const tmp = hashCons({} as T);
    hashC.outputLen = tmp.outputLen;
    hashC.blockLen = tmp.blockLen;
    hashC.create = (opts: T) => hashCons(opts);
    return hashC;
}

export function randomBytes(bytesLength = 32): Uint8Array {
    if (crypto && typeof crypto.getRandomValues === "function") {
        return crypto.getRandomValues(new Uint8Array(bytesLength));
    }
    if (crypto && typeof crypto.randomBytes === "function") {
        return crypto.randomBytes(bytesLength);
    }
    throw new Error("crypto.getRandomValues must be defined");
}
