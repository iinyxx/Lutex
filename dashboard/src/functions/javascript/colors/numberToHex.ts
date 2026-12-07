export const numberToHexColor = (number: number) => {
    try {
        if (typeof number !== "number" || isNaN(number)) {
            return "#000000";
        }
        const hexColor = number.toString(16).padStart(6, "0");
        return `#${hexColor}`;
    } catch {
        return number;
    }
};
