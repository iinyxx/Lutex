export default function percentageOfCaps(content: string): number {
    const totalChars = content.length;
    if (totalChars === 0) return 0;

    const capsChars = content.split('').filter(char => char >= 'A' && char <= 'Z').length;
    return Math.floor((capsChars / totalChars) * 100);
}