class X64Word {
    high: number;
    low: number;

    constructor(high: number, low: number) {
        this.high = high | 0;
        this.low = low | 0;
    }

    static create(high: number, low: number): X64Word {
        return new X64Word(high, low);
    }

    clone(): X64Word {
        return new X64Word(this.high, this.low);
    }
}

class X64WordArray {
    words: X64Word[];
    sigBytes: number;

    constructor(words: X64Word[] = [], sigBytes: number = words.length * 8) {
        this.words = words;
        this.sigBytes = sigBytes;
    }

    toX32(): number[] {
        const x32Words: number[] = [];
        for (const word of this.words) {
            x32Words.push(word.high, word.low);
        }
        return x32Words;
    }

    clone(): X64WordArray {
        return new X64WordArray(
            this.words.map((word) => word.clone()),
            this.sigBytes,
        );
    }
}

const K: X64Word[] = [
    X64Word.create(0x428a2f98, 0xd728ae22),
    X64Word.create(0x71374491, 0x23ef65cd),
    X64Word.create(0xb5c0fbcf, 0xec4d3b2f),
    X64Word.create(0xe9b5dba5, 0x8189dbbc),
    X64Word.create(0x3956c25b, 0xf348b538),
    X64Word.create(0x59f111f1, 0xb605d019),
    X64Word.create(0x923f82a4, 0xaf194f9b),
    X64Word.create(0xab1c5ed5, 0xda6d8118),
    X64Word.create(0xd807aa98, 0xa3030242),
    X64Word.create(0x12835b01, 0x45706fbe),
    X64Word.create(0x243185be, 0x4ee4b28c),
    X64Word.create(0x550c7dc3, 0xd5ffb4e2),
    X64Word.create(0x72be5d74, 0xf27b896f),
    X64Word.create(0x80deb1fe, 0x3b1696b1),
    X64Word.create(0x9bdc06a7, 0x25c71235),
    X64Word.create(0xc19bf174, 0xcf692694),
    X64Word.create(0xe49b69c1, 0x9ef14ad2),
    X64Word.create(0xefbe4786, 0x384f25e3),
    X64Word.create(0x0fc19dc6, 0x8b8cd5b5),
    X64Word.create(0x240ca1cc, 0x77ac9c65),
    X64Word.create(0x2de92c6f, 0x592b0275),
    X64Word.create(0x4a7484aa, 0x6ea6e483),
    X64Word.create(0x5cb0a9dc, 0xbd41fbd4),
    X64Word.create(0x76f988da, 0x831153b5),
    X64Word.create(0x983e5152, 0xee66dfab),
    X64Word.create(0xa831c66d, 0x2db43210),
    X64Word.create(0xb00327c8, 0x98fb213f),
    X64Word.create(0xbf597fc7, 0xbeef0ee4),
    X64Word.create(0xc6e00bf3, 0x3da88fc2),
    X64Word.create(0xd5a79147, 0x930aa725),
    X64Word.create(0x06ca6351, 0xe003826f),
    X64Word.create(0x14292967, 0x0a0e6e70),
    X64Word.create(0x27b70a85, 0x46d22ffc),
    X64Word.create(0x2e1b2138, 0x5c26c926),
    X64Word.create(0x4d2c6dfc, 0x5ac42aed),
    X64Word.create(0x53380d13, 0x9d95b3df),
    X64Word.create(0x650a7354, 0x8baf63de),
    X64Word.create(0x766a0abb, 0x3c77b2a8),
    X64Word.create(0x81c2c92e, 0x47edaee6),
    X64Word.create(0x92722c85, 0x1482353b),
    X64Word.create(0xa2bfe8a1, 0x4cf10364),
    X64Word.create(0xa81a664b, 0xbc423001),
    X64Word.create(0xc24b8b70, 0xd0f89791),
    X64Word.create(0xc76c51a3, 0x0654be30),
    X64Word.create(0xd192e819, 0xd6ef5218),
    X64Word.create(0xd6990624, 0x5565a910),
    X64Word.create(0xf40e3585, 0x5771202a),
    X64Word.create(0x106aa070, 0x32bbd1b8),
    X64Word.create(0x19a4c116, 0xb8d2d0c8),
    X64Word.create(0x1e376c08, 0x5141ab53),
    X64Word.create(0x2748774c, 0xdf8eeb99),
    X64Word.create(0x34b0bcb5, 0xe19b48a8),
    X64Word.create(0x391c0cb3, 0xc5c95a63),
    X64Word.create(0x4ed8aa4a, 0xe3418acb),
    X64Word.create(0x5b9cca4f, 0x7763e373),
    X64Word.create(0x682e6ff3, 0xd6b2b8a3),
    X64Word.create(0x748f82ee, 0x5defb2fc),
    X64Word.create(0x78a5636f, 0x43172f60),
    X64Word.create(0x84c87814, 0xa1f0ab72),
    X64Word.create(0x8cc70208, 0x1a6439ec),
    X64Word.create(0x90befffa, 0x23631e28),
    X64Word.create(0xa4506ceb, 0xde82bde9),
    X64Word.create(0xbef9a3f7, 0xb2c67915),
    X64Word.create(0xc67178f2, 0xe372532b),
    X64Word.create(0xca273ece, 0xea26619c),
    X64Word.create(0xd186b8c7, 0x21c0c207),
    X64Word.create(0xeada7dd6, 0xcde0eb1e),
    X64Word.create(0xf57d4f7f, 0xee6ed178),
    X64Word.create(0x06f067aa, 0x72176fba),
    X64Word.create(0x0a637dc5, 0xa2c898a6),
    X64Word.create(0x113f9804, 0xbef90dae),
    X64Word.create(0x1b710b35, 0x131c471b),
    X64Word.create(0x28db77f5, 0x23047d84),
    X64Word.create(0x32caab7b, 0x40c72493),
    X64Word.create(0x3c9ebe0a, 0x15c9bebc),
    X64Word.create(0x431d67c4, 0x9c100d4c),
    X64Word.create(0x4cc5d4be, 0xcb3e42b6),
    X64Word.create(0x597f299c, 0xfc657e2a),
    X64Word.create(0x5fcb6fab, 0x3ad6faec),
    X64Word.create(0x6c44198c, 0x4a475817),
];

class SHA512 {
    private _hash!: X64WordArray;

    constructor() {
        this.reset();
    }

    reset(): void {
        this._hash = new X64WordArray([
            X64Word.create(0x6a09e667, 0xf3bcc908),
            X64Word.create(0xbb67ae85, 0x84caa73b),
            X64Word.create(0x3c6ef372, 0xfe94f82b),
            X64Word.create(0xa54ff53a, 0x5f1d36f1),
            X64Word.create(0x510e527f, 0xade682d1),
            X64Word.create(0x9b05688c, 0x2b3e6c1f),
            X64Word.create(0x1f83d9ab, 0xfb41bd6b),
            X64Word.create(0x5be0cd19, 0x137e2179),
        ]);
    }

    private _processBlock(M: number[], offset: number): void {
        const W: X64Word[] = new Array(80);
        for (let i = 0; i < 16; i++) {
            W[i] = X64Word.create(M[offset + i * 2], M[offset + i * 2 + 1]);
        }
        for (let i = 16; i < 80; i++) {
            const gamma0x = W[i - 15];
            const gamma0xh = gamma0x.high;
            const gamma0xl = gamma0x.low;
            const gamma0h =
                ((gamma0xh >>> 1) | (gamma0xl << 31)) ^
                ((gamma0xh >>> 8) | (gamma0xl << 24)) ^
                (gamma0xh >>> 7);
            const gamma0l =
                ((gamma0xl >>> 1) | (gamma0xh << 31)) ^
                ((gamma0xl >>> 8) | (gamma0xh << 24)) ^
                ((gamma0xl >>> 7) | (gamma0xh << 25));

            const gamma1x = W[i - 2];
            const gamma1xh = gamma1x.high;
            const gamma1xl = gamma1x.low;
            const gamma1h =
                ((gamma1xh >>> 19) | (gamma1xl << 13)) ^
                ((gamma1xh << 3) | (gamma1xl >>> 29)) ^
                (gamma1xh >>> 6);
            const gamma1l =
                ((gamma1xl >>> 19) | (gamma1xh << 13)) ^
                ((gamma1xl << 3) | (gamma1xh >>> 29)) ^
                ((gamma1xl >>> 6) | (gamma1xh << 26));

            const Wi7 = W[i - 7];
            const Wi16 = W[i - 16];

            const Wil = gamma0l + Wi7.low + gamma1l + Wi16.low;
            const Wih =
                gamma0h +
                Wi7.high +
                gamma1h +
                Wi16.high +
                (Wil >>> 0 < gamma0l >>> 0 ? 1 : 0);

            W[i] = X64Word.create(Wih, Wil);
        }

        let ah = this._hash.words[0].high;
        let al = this._hash.words[0].low;
        let bh = this._hash.words[1].high;
        let bl = this._hash.words[1].low;
        let ch = this._hash.words[2].high;
        let cl = this._hash.words[2].low;
        let dh = this._hash.words[3].high;
        let dl = this._hash.words[3].low;
        let eh = this._hash.words[4].high;
        let el = this._hash.words[4].low;
        let fh = this._hash.words[5].high;
        let fl = this._hash.words[5].low;
        let gh = this._hash.words[6].high;
        let gl = this._hash.words[6].low;
        let hh = this._hash.words[7].high;
        let hl = this._hash.words[7].low;

        for (let i = 0; i < 80; i++) {
            const Ki = K[i];
            const Wil = W[i].low;
            const Wih = W[i].high;

            const chh = (eh & fh) ^ (~eh & gh);
            const chl = (el & fl) ^ (~el & gl);
            const majh = (ah & bh) ^ (ah & ch) ^ (bh & ch);
            const majl = (al & bl) ^ (al & cl) ^ (bl & cl);

            const sigma0h =
                ((ah >>> 28) | (al << 4)) ^
                ((ah << 30) | (al >>> 2)) ^
                ((ah << 25) | (al >>> 7));
            const sigma0l =
                ((al >>> 28) | (ah << 4)) ^
                ((al << 30) | (ah >>> 2)) ^
                ((al << 25) | (ah >>> 7));
            const sigma1h =
                ((eh >>> 14) | (el << 18)) ^
                ((eh >>> 18) | (el << 14)) ^
                ((eh << 23) | (el >>> 9));
            const sigma1l =
                ((el >>> 14) | (eh << 18)) ^
                ((el >>> 18) | (eh << 14)) ^
                ((el << 23) | (eh >>> 9));

            const t1l = hl + sigma1l + chl + Ki.low + Wil;
            const t1h =
                hh +
                sigma1h +
                chh +
                Ki.high +
                Wih +
                (t1l >>> 0 < hl >>> 0 ? 1 : 0);

            const t2l = sigma0l + majl;
            const t2h = sigma0h + majh + (t2l >>> 0 < sigma0l >>> 0 ? 1 : 0);

            hh = gh;
            hl = gl;
            gh = fh;
            gl = fl;
            fh = eh;
            fl = el;
            el = (dl + t1l) | 0;
            eh = (dh + t1h + (el >>> 0 < dl >>> 0 ? 1 : 0)) | 0;
            dh = ch;
            dl = cl;
            ch = bh;
            cl = bl;
            bh = ah;
            bl = al;
            al = (t1l + t2l) | 0;
            ah = (t1h + t2h + (al >>> 0 < t1l >>> 0 ? 1 : 0)) | 0;
        }

        this._hash.words[0].low = (this._hash.words[0].low + al) | 0;
        this._hash.words[0].high =
            (this._hash.words[0].high +
                ah +
                (this._hash.words[0].low >>> 0 < al >>> 0 ? 1 : 0)) |
            0;
        this._hash.words[1].low = (this._hash.words[1].low + bl) | 0;
        this._hash.words[1].high =
            (this._hash.words[1].high +
                bh +
                (this._hash.words[1].low >>> 0 < bl >>> 0 ? 1 : 0)) |
            0;
        this._hash.words[2].low = (this._hash.words[2].low + cl) | 0;
        this._hash.words[2].high =
            (this._hash.words[2].high +
                ch +
                (this._hash.words[2].low >>> 0 < cl >>> 0 ? 1 : 0)) |
            0;
        this._hash.words[3].low = (this._hash.words[3].low + dl) | 0;
        this._hash.words[3].high =
            (this._hash.words[3].high +
                dh +
                (this._hash.words[3].low >>> 0 < dl >>> 0 ? 1 : 0)) |
            0;
        this._hash.words[4].low = (this._hash.words[4].low + el) | 0;
        this._hash.words[4].high =
            (this._hash.words[4].high +
                eh +
                (this._hash.words[4].low >>> 0 < el >>> 0 ? 1 : 0)) |
            0;
        this._hash.words[5].low = (this._hash.words[5].low + fl) | 0;
        this._hash.words[5].high =
            (this._hash.words[5].high +
                fh +
                (this._hash.words[5].low >>> 0 < fl >>> 0 ? 1 : 0)) |
            0;
        this._hash.words[6].low = (this._hash.words[6].low + gl) | 0;
        this._hash.words[6].high =
            (this._hash.words[6].high +
                gh +
                (this._hash.words[6].low >>> 0 < gl >>> 0 ? 1 : 0)) |
            0;
        this._hash.words[7].low = (this._hash.words[7].low + hl) | 0;
        this._hash.words[7].high =
            (this._hash.words[7].high +
                hh +
                (this._hash.words[7].low >>> 0 < hl >>> 0 ? 1 : 0)) |
            0;
    }

    private _finalize(): number[] {
        const data = this._hash.toX32();
        const nBitsTotal = data.length * 32;
        const nBitsLeft = data.length * 32;

        data[nBitsLeft >>> 5] |= 0x80 << (24 - (nBitsLeft % 32));
        data[(((nBitsLeft + 128) >>> 10) << 5) + 30] = Math.floor(
            nBitsTotal / 0x100000000,
        );
        data[(((nBitsLeft + 128) >>> 10) << 5) + 31] = nBitsTotal;

        this._processBlock(data, 0);

        return this._hash.toX32();
    }

    finalize(message: string | number[]): number[] {
        const messageArray =
            typeof message === "string" ? this.stringToWords(message) : message;
        this._processBlock(messageArray, 0);
        return this._finalize();
    }

    private stringToWords(str: string): number[] {
        const words: number[] = [];
        for (let i = 0; i < str.length; i++) {
            words.push(str.charCodeAt(i));
        }
        return words;
    }
}

function toHex(num: number): string {
    return (num >>> 0).toString(16).padStart(8, "0");
}

export default function sha512(message: string | number[]): string {
    const hashArray = new SHA512().finalize(message);
    let hashHex = "";
    for (const num of hashArray) {
        hashHex += toHex(num);
    }
    return hashHex;
}
