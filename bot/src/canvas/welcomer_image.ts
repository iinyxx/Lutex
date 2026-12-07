import { createCanvas, GlobalFonts, type Image, type SKRSContext2D } from '@napi-rs/canvas';
import loadImageFromUrl from './functions/loadImageFromUrl';
import { fileURLToPath } from "node:url";
import { drawWelcomeText, layoutWelcomeText, welcomeFontFamily, type WelcomeText } from "@lutex/contracts/welcomer-canvas";
interface Background {
    type: number;
    url: string;
}

interface ImageElement {
    height: number;
    width: number;
    radius: number;
    x: number;
    y: number;
    enabled: boolean;
}

interface WelcomerData {
    height: number;
    width: number;
    background: Background;
    texts: WelcomeText[];
    userImage: ImageElement;
    guildImage: ImageElement;
}
GlobalFonts.registerFromPath(
    fileURLToPath(new URL("../fonts/profile/Rubik-VariableFont_wght.ttf", import.meta.url)),
    welcomeFontFamily,
);

const drawImageWithClipping = async (
    ctx: SKRSContext2D,
    imageData: ImageElement,
    src: string
) => {
    if (!imageData.enabled) return;

    try {
        let image;
        try {
            image = await loadImageFromUrl(src);
        } catch (err) {
            console.log(err);
            const randomAvatar = `https://cdn.discordapp.com/embed/avatars/${Math.floor(Math.random() * 6)}.png`;
            image = await loadImageFromUrl(randomAvatar);
        }

        const { x, y, width, height, radius } = imageData;
        if (radius >= 50) {
            const circleRadius = Math.min(width, height) / 2;
            const centerX = x + width / 2;
            const centerY = y + height / 2;
            ctx.save();
            ctx.beginPath();
            ctx.arc(centerX, centerY, circleRadius, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(image, x, y, width, height);
            ctx.restore();
        } else {
            // Otherwise, draw a rounded rectangle.
            const percent = Math.min(Math.round(radius) / 100, 0.5);
            const pixelRadius = Math.min(width, height) * percent;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(x + pixelRadius, y);
            ctx.lineTo(x + width - pixelRadius, y);
            ctx.quadraticCurveTo(x + width, y, x + width, y + pixelRadius);
            ctx.lineTo(x + width, y + height - pixelRadius);
            ctx.quadraticCurveTo(x + width, y + height, x + width - pixelRadius, y + height);
            ctx.lineTo(x + pixelRadius, y + height);
            ctx.quadraticCurveTo(x, y + height, x, y + height - pixelRadius);
            ctx.lineTo(x, y + pixelRadius);
            ctx.quadraticCurveTo(x, y, x + pixelRadius, y);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(image, x, y, width, height);
            ctx.restore();
        }
    } catch (error) {
        console.error('Error drawing image:', error);
    }
};

export const welcomerImageCanvas = async (
    data: WelcomerData,
    memberAvatar: string,
    guildIcon?: string
) => {
    const canvas = createCanvas(data.width, data.height);
    const ctx = canvas.getContext('2d');

    if (data.background.url) {
        try {
            const background: Image = await loadImageFromUrl(data.background.url);
            ctx.drawImage(background, 0, 0, data.width, data.height);
        } catch (error) {
        }
    }

    await drawImageWithClipping(ctx, data.userImage, memberAvatar);

    if (data.guildImage.enabled && guildIcon) {
        await drawImageWithClipping(ctx, data.guildImage, guildIcon);
    }

    for (const textEl of data.texts) {
        ctx.save();
        ctx.translate(textEl.x, textEl.y);
        drawWelcomeText(ctx, textEl, layoutWelcomeText(ctx, textEl));
        ctx.restore();
    }

    return canvas.toBuffer('image/png');
};
