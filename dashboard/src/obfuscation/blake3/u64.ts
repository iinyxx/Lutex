const U32_MASK64 = /* @__PURE__ */ BigInt(2 ** 32 - 1);
const _32n = /* @__PURE__ */ BigInt(32);

interface U64Parts {
    h: number;
    l: number;
}

function fromBig(n: bigint, le: boolean = false): U64Parts {
    if (le)
        return {
            h: Number(n & U32_MASK64),
            l: Number((n >> _32n) & U32_MASK64),
        };
    return {
        h: Number((n >> _32n) & U32_MASK64) | 0,
        l: Number(n & U32_MASK64) | 0,
    };
}

function split(lst: bigint[], le: boolean = false): Uint32Array[] {
    const Ah = new Uint32Array(lst.length);
    const Al = new Uint32Array(lst.length);
    for (let i = 0; i < lst.length; i++) {
        const { h, l } = fromBig(lst[i], le);
        [Ah[i], Al[i]] = [h, l];
    }
    return [Ah, Al];
}

const toBig = (h: number, l: number): bigint =>
    (BigInt(h >>> 0) << _32n) | BigInt(l >>> 0);

const shrSH = (h: number, _l: number, s: number): number => h >>> s;
const shrSL = (h: number, l: number, s: number): number =>
    (h << (32 - s)) | (l >>> s);

const rotrSH = (h: number, l: number, s: number): number =>
    (h >>> s) | (l << (32 - s));
const rotrSL = (h: number, l: number, s: number): number =>
    (h << (32 - s)) | (l >>> s);

const rotrBH = (h: number, l: number, s: number): number =>
    (h << (64 - s)) | (l >>> (s - 32));
const rotrBL = (h: number, l: number, s: number): number =>
    (h >>> (s - 32)) | (l << (64 - s));

const rotr32H = (_h: number, l: number): number => l;
const rotr32L = (h: number): number => h;

const rotlSH = (h: number, l: number, s: number): number =>
    (h << s) | (l >>> (32 - s));
const rotlSL = (h: number, l: number, s: number): number =>
    (l << s) | (h >>> (32 - s));

const rotlBH = (h: number, l: number, s: number): number =>
    (l << (s - 32)) | (h >>> (64 - s));
const rotlBL = (h: number, l: number, s: number): number =>
    (h << (s - 32)) | (l >>> (64 - s));

function add(Ah: number, Al: number, Bh: number, Bl: number): U64Parts {
    const l = (Al >>> 0) + (Bl >>> 0);
    return { h: (Ah + Bh + ((l / 2 ** 32) | 0)) | 0, l: l | 0 };
}

const add3L = (Al: number, Bl: number, Cl: number): number =>
    (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0);
const add3H = (low: number, Ah: number, Bh: number, Ch: number): number =>
    (Ah + Bh + Ch + ((low / 2 ** 32) | 0)) | 0;

const add4L = (Al: number, Bl: number, Cl: number, Dl: number): number =>
    (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0);
const add4H = (
    low: number,
    Ah: number,
    Bh: number,
    Ch: number,
    Dh: number,
): number => (Ah + Bh + Ch + Dh + ((low / 2 ** 32) | 0)) | 0;

const add5L = (
    Al: number,
    Bl: number,
    Cl: number,
    Dl: number,
    El: number,
): number => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0) + (El >>> 0);
const add5H = (
    low: number,
    Ah: number,
    Bh: number,
    Ch: number,
    Dh: number,
    Eh: number,
): number => (Ah + Bh + Ch + Dh + Eh + ((low / 2 ** 32) | 0)) | 0;

export {
    fromBig,
    split,
    toBig,
    shrSH,
    shrSL,
    rotrSH,
    rotrSL,
    rotrBH,
    rotrBL,
    rotr32H,
    rotr32L,
    rotlSH,
    rotlSL,
    rotlBH,
    rotlBL,
    add,
    add3L,
    add3H,
    add4L,
    add4H,
    add5H,
    add5L,
};

const u64 = {
    fromBig,
    split,
    toBig,
    shrSH,
    shrSL,
    rotrSH,
    rotrSL,
    rotrBH,
    rotrBL,
    rotr32H,
    rotr32L,
    rotlSH,
    rotlSL,
    rotlBH,
    rotlBL,
    add,
    add3L,
    add3H,
    add4L,
    add4H,
    add5H,
    add5L,
};

export default u64;
