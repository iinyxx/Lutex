export default function shorterNumber(input: number): string {
    let numberStr = input.toString().match(/\d+(\.\d+)?/g);
    let numberStrValue = '';
    if (Array.isArray(numberStr)) {
        numberStrValue = numberStr[0];
    }
    let number = Math.round(parseFloat(numberStrValue));
    if (number < 1000) return number.toString();

    const trillion = 1_000_000_000_000;
    const billion = 1_000_000_000;
    const million = 1_000_000;
    const thousand = 1_000;

    const formatNumber = (num: number, divisor: number, suffix: string): string => {
        const formattedNumber = (num / divisor).toFixed(2).replace(/\.?0+$/, '');
        return formattedNumber.endsWith('.00') ? `${Math.round(num / divisor)}${suffix}` : `${formattedNumber}${suffix}`;
    };

    if (number >= trillion) {
        return formatNumber(number, trillion, 't');
    } else if (number >= billion) {
        return formatNumber(number, billion, 'b');
    } else if (number >= million) {
        return formatNumber(number, million, 'm');
    } else if (number >= thousand) {
        return formatNumber(number, thousand, 'k');
    } else {
        return number.toString();
    }
}