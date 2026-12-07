function obfuscateString1(str: string): string {
    return str
        .split("")
        .reverse()
        .map((char) => String.fromCharCode(char.charCodeAt(0) + 3))
        .join("");
}

function obfuscateString2(str: string): string {
    const encoded = btoa(str);
    return encoded.split("").reverse().join("");
}

function obfuscateString3(str: string, key: number): string {
    return str
        .split("")
        .map((char) => String.fromCharCode(char.charCodeAt(0) ^ key))
        .join("");
}
function obfuscateString4(str: string): string {
    const unicodeArr = Array.from(str).map((char) => char.charCodeAt(0));
    unicodeArr.sort((a, b) => a - b);
    return unicodeArr.map((code) => String.fromCharCode(code)).join("");
}

function obfuscateString5(str: string, shift: number): string {
    return str
        .split("")
        .map((char, index) => {
            const charCode = char.charCodeAt(0);
            const shiftValue = (charCode + shift + index) % 256;
            return String.fromCharCode(shiftValue);
        })
        .join("");
}

function obfuscateString6(str: string): string {
    const arr = str.split("");
    for (let i = 0; i < arr.length - 1; i += 2) {
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
    }
    return arr.reverse().join("");
}

function obfuscateString7(str: string, shift: number): string {
    const encoded = btoa(str);
    return encoded
        .split("")
        .map((char, index) => {
            const charCode = char.charCodeAt(0);
            const newCharCode = (charCode + shift + index) % 256;
            return String.fromCharCode(newCharCode);
        })
        .join("");
}

function obfuscateString8(str: string): string {
    const binaryArr = Array.from(str).map((char) =>
        char.charCodeAt(0).toString(2).padStart(8, "0"),
    );
    binaryArr.reverse();
    return binaryArr.join("");
}

function obfuscateAll(str: string, key: number, shift: number): string {
    const obfuscated1 = obfuscateString1(str);
    const obfuscated2 = obfuscateString2(obfuscated1);
    const obfuscated3 = obfuscateString3(obfuscated2, key);
    const obfuscated4 = obfuscateString4(obfuscated3);
    const obfuscated5 = obfuscateString5(obfuscated4, shift);
    const obfuscated6 = obfuscateString6(obfuscated5);
    const obfuscated7 = obfuscateString7(obfuscated6, shift);
    const obfuscated8 = obfuscateString8(obfuscated7);

    return obfuscated8;
}

export default function BinaryHash(
    str: string,
    key: number,
    shift: number,
): string {
    const obfuscated = obfuscateAll(str, key, shift);
    return obfuscated;
}
