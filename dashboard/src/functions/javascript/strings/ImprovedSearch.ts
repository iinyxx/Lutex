export default function imporvedSearch(
    str1: string,
    str2: string,
    threshold: number = 0.7,
): boolean {
    if (!str1 || !str2) return true;
    str1 = str1.toLowerCase();
    str2 = str2.toLowerCase();

    if (str1.includes(str2) || str2.includes(str1)) return true;

    const levenshtein = (a: string, b: string): number => {
        const matrix: number[][] = Array(b.length + 1)
            .fill(null)
            .map(() => Array(a.length + 1).fill(0));

        for (let i = 0; i <= b.length; i++) matrix[i][0] = i;
        for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                const cost = b[i - 1] === a[j - 1] ? 0 : 1;
                matrix[i][j] = Math.min(
                    matrix[i - 1][j] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j - 1] + cost,
                );
            }
        }

        return matrix[b.length][a.length];
    };

    const distance = levenshtein(str1, str2);
    const similarity = 1 - distance / Math.max(str1.length, str2.length);

    return similarity >= threshold;
}
