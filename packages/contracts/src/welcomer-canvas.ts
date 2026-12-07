// The template coordinates are native canvas pixels. Both renderers draw each
// text box in local coordinates, with (0, 0) at its saved top-left corner.
export interface WelcomeText {
    x: number;
    y: number;
    width: number;
    text: string;
    fontSize: number;
    wrap: boolean;
    align: "left" | "center" | "right";
    color: string;
}

export const welcomeFontFamily = "Rubik SemiBold";
export const welcomeFont = (size: number) =>
    `bold ${size}px "${welcomeFontFamily}"`;

type TextContext = Pick<
    CanvasRenderingContext2D,
    | "font"
    | "textBaseline"
    | "textAlign"
    | "direction"
    | "save"
    | "restore"
    | "beginPath"
    | "rect"
    | "clip"
    | "fillText"
    | "measureText"
> & { fillStyle: unknown };

export function layoutWelcomeText(
    ctx: Pick<TextContext, "font" | "measureText">,
    box: WelcomeText,
) {
    ctx.font = welcomeFont(box.fontSize);
    const lines: string[] = [];
    if (!box.wrap) {
        lines.push(box.text);
    } else {
        for (const paragraph of box.text.split(/\r?\n/)) {
            let line = "";
            for (const word of paragraph.split(" ")) {
                const candidate = line ? line + " " + word : word;
                if (ctx.measureText(candidate).width <= box.width) {
                    line = candidate;
                    continue;
                }
                if (line) lines.push(line);
                line = "";
                for (const char of word) {
                    if (
                        line &&
                        ctx.measureText(line + char).width > box.width
                    ) {
                        lines.push(line);
                        line = "";
                    }
                    line += char;
                }
            }
            lines.push(line);
        }
    }
    // Rubik's capital height is 700 of its 1000 units per em. Center the
    // capital within each line, leaving room below the baseline for descenders.
    const firstBaseline = box.fontSize * 0.85;
    const drawX =
        box.align === "center"
            ? box.width / 2
            : box.align === "right"
              ? box.width
              : 0;
    return { lines, firstBaseline, drawX, height: lines.length * box.fontSize };
}

export function drawWelcomeText(
    ctx: TextContext,
    box: WelcomeText,
    layout: ReturnType<typeof layoutWelcomeText>,
) {
    ctx.save();
    ctx.font = welcomeFont(box.fontSize);
    ctx.textAlign = box.align;
    ctx.textBaseline = "alphabetic";
    ctx.direction = "ltr";
    ctx.fillStyle = box.color;
    ctx.beginPath();
    ctx.rect(0, 0, box.width, layout.height);
    ctx.clip();
    layout.lines.forEach((line, i) => {
        ctx.fillText(
            line,
            layout.drawX,
            layout.firstBaseline + i * box.fontSize,
        );
    });
    ctx.restore();
}
