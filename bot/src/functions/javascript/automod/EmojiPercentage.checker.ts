export default function getEmojiPercentage(input: string): number {
    const discordEmojiRegex = /(:\w+:|<:\w+:\d+>)/g;
    const unicodeEmojiRegex = /[\p{Emoji}]/gu;


    const discordEmojiMatches: string[] = input.match(discordEmojiRegex) || [];
    const unicodeEmojiMatches: string[] = input.match(unicodeEmojiRegex) || [];

    const totalEmojiMatches = discordEmojiMatches.length + unicodeEmojiMatches.length;

    const totalCharacters = input.length;

    if (totalEmojiMatches === 0) return 0;

    const emojiCharacterCount = discordEmojiMatches.reduce((acc, emoji) => acc + emoji.length, 0) +
        unicodeEmojiMatches.reduce((acc, emoji) => acc + emoji.length, 0);

    return Math.floor((emojiCharacterCount / totalCharacters) * 100);
}