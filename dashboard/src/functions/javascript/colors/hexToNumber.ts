export default function hexToNumber(hex: string): number {
    if (!/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex)) {
        throw new Error("Invalid hex color format");
    }

    let r: number, g: number, b: number;

    if (hex.length === 4) {
        // Handle shorthand hex (e.g., #RGB)
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
    } else {
        // Handle full hex (e.g., #RRGGBB)
        r = parseInt(hex.substring(1, 3), 16);
        g = parseInt(hex.substring(3, 5), 16);
        b = parseInt(hex.substring(5, 7), 16);
    }

    // Convert RGB to a single number
    return (r << 16) + (g << 8) + b;
}
