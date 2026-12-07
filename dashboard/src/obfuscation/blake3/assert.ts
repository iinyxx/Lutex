"use strict";

export function anumber(n: number): void {
    if (!Number.isSafeInteger(n) || n < 0)
        throw new Error(`positive integer expected, got ${n}`);
}

function isBytes(a: unknown): a is Uint8Array {
    return (
        a instanceof Uint8Array ||
        (ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array")
    );
}

export function abytes(b: unknown, ...lengths: number[]): void {
    if (!isBytes(b)) throw new Error("Uint8Array expected");
    if (lengths.length > 0 && !lengths.includes(b.length))
        throw new Error(
            `Uint8Array expected of length ${lengths}, got length=${b.length}`,
        );
}

interface Hash {
    create: () => Hash;
    outputLen: number;
    blockLen: number;
    destroyed?: boolean;
    finished?: boolean;
    digest: () => Uint8Array;
}

export function ahash(h: unknown): asserts h is Hash {
    if (
        typeof h !== "function" ||
        typeof (h as unknown as Hash).create !== "function"
    )
        throw new Error("Hash should be wrapped by utils.wrapConstructor");
    anumber((h as unknown as Hash).outputLen);
    anumber((h as unknown as Hash).blockLen);
}

export function aexists(instance: Hash, checkFinished: boolean = true): void {
    if (instance.destroyed) throw new Error("Hash instance has been destroyed");
    if (checkFinished && instance.finished)
        throw new Error("Hash#digest() has already been called");
}

export function aoutput(out: unknown, instance: Hash): void {
    abytes(out);
    const min = instance.outputLen;
    if ((out as Uint8Array).length < min) {
        throw new Error(
            `digestInto() expects output buffer of length at least ${min}`,
        );
    }
}
