export default function serverNameDiscordFormat(input: string): string {
    if (!input) return "";
    const transformedString = input.replace(/(\b\w)[^\s-]*/g, "$1");
    return transformedString.split(" ").join("");
}
