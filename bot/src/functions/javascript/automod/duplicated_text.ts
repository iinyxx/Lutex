export default function countDuplicates(str: string): number {
    const minLength = 3;
    const words = str.split(' ');

    const wordCount: { [key: string]: number } = {};

    // Count occurrences of each word
    words.forEach(word => {
        if (word.length >= minLength) {
            wordCount[word] = (wordCount[word] || 0) + 1;
        }
    });

    let duplicates = 0;
    for (const count of Object.values(wordCount)) {
        if (count > 1) {
            duplicates += count;
        }
    }

    return duplicates;
}