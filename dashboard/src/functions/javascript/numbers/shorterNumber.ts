export default function shorterNumber(number: number | string): string {
    try {
        const match = number.toString().match(/\d+(\.\d+)?/g);
        if (match !== null) {
            const parsedNumber = Math.round(parseFloat(match[0]));
            if (parsedNumber < 1000) return parsedNumber.toString();
            number = parsedNumber;
        }

        const trillion = 1_000_000_000_000;
        const billion = 1_000_000_000;
        const million = 1_000_000;
        const thousand = 1_000;

        if (typeof number === "number") {
            if (number >= trillion) {
                const formattedNumber = (number / trillion)
                    .toFixed(2)
                    .replace(/\.?0+$/, "");
                return formattedNumber.endsWith(".00")
                    ? `${Math.round(number / trillion)}t`
                    : `${formattedNumber}t`;
            } else if (number >= billion) {
                const formattedNumber = (number / billion)
                    .toFixed(2)
                    .replace(/\.?0+$/, "");
                return formattedNumber.endsWith(".00")
                    ? `${Math.round(number / billion)}b`
                    : `${formattedNumber}b`;
            } else if (number >= million) {
                const formattedNumber = (number / million)
                    .toFixed(2)
                    .replace(/\.?0+$/, "");
                return formattedNumber.endsWith(".00")
                    ? `${Math.round(number / million)}m`
                    : `${formattedNumber}m`;
            } else if (number >= thousand) {
                const formattedNumber = (number / thousand)
                    .toFixed(2)
                    .replace(/\.?0+$/, "");
                return formattedNumber.endsWith(".00")
                    ? `${Math.round(number / thousand)}k`
                    : `${formattedNumber}k`;
            }
        }

        return number?.toString() || "0";
    } catch {
        return number?.toString() || "0";
    }
}
