import { createCanvas, SKRSContext2D, loadImage, GlobalFonts } from '@napi-rs/canvas';
import loadImageFromUrl from './functions/loadImageFromUrl';
import { BufferResolvable } from 'discord.js';
import AvailableLanguages from '@interfaces/AvailableLanguages';
import translate from '@functions/javascript/translations/translate';

const icons = {
    chat: "src/public/icons/chat.svg",
    dollar: "src/public/icons/dollar.svg",
    rep: "src/public/icons/rep.svg",
    top: "src/public/icons/top.svg",
    voice: "src/public/icons/voice.svg",
    xp: "src/public/icons/xp.svg",
}

const fontFamily = "Rubik SemiBold";
const fontSource = "Rubik-VariableFont_wght";
GlobalFonts.registerFromPath(`./src/fonts/profile/${fontSource}.ttf`, fontFamily);

interface BorderSettings {
    size: number;
    color: string;
}

interface IconSettings {
    src: string;
    size: number;
    spaceFromLevel?: number;
}

interface BarData {
    level: number;
    rank: number;
    totalXp: number;
}

interface ProgressBarSettings {
    width: number;
    height: number;
    top: number;
    left: number;
    backgroundColor: string;
    borderRadius: number;
    percentage: number;
    color: string;
    textColor: string;
    border: BorderSettings;
    text: string;
    data: BarData;
    levelOffset: number;
    icon: IconSettings;
}

interface TextSettings {
    text: string;
    color: string;
    fontSize: number;
    top: number | null;
    left: number | null;
    marginTop?: number;
}

interface GuildIconSettings {
    src?: string;
    width: number;
    height: number;
    top: number;
    left: number;
    radius: number;
}

interface GuildSettings {
    icon: GuildIconSettings;
    text: TextSettings;
}

interface UserImageSettings {
    src: string;
    width: number;
    height: number;
    borderRadius: number;
    top: number;
    left: number;
}

interface CardSettings {
    background: string;
    borderRadius: number;
}

interface RankCardSettings {
    card: CardSettings;
    userImage: UserImageSettings;
    textBar: ProgressBarSettings;
    voiceBar: ProgressBarSettings;
    username: TextSettings;
    guild: GuildSettings;
}

const canvasWidth = 1000;
const canvasHeight = 300;

const canvas = createCanvas(canvasWidth, canvasHeight);
const ctx = canvas.getContext('2d');

function roundedRect(ctx: SKRSContext2D, x: number, y: number, w: number, h: number, r: number): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
}

interface RankCardParams {
    background: string;
    userImage: string;
    username: string;
    guildImage?: string;
    guildName: string;
    textLevelCurrentXP: number;
    textLevelTotalXP: number;
    textLevel: number;
    textTotalXP: number;
    textRank: number;
    voiceLevelCurrentXP: number;
    voiceLevelTotalXP: number;
    voiceLevel: number;
    voiceTotalXP: number;
    voiceRank: number;
    language: AvailableLanguages
}

export default async function drawRankCard({
    background,
    userImage,
    username,
    guildImage,
    guildName,
    textLevelCurrentXP,
    textLevelTotalXP,
    textLevel,
    textTotalXP,
    textRank,
    voiceLevelCurrentXP,
    voiceLevelTotalXP,
    voiceLevel,
    voiceTotalXP,
    voiceRank,
    language,
}: RankCardParams): Promise<BufferResolvable> {
    try {
        const settings: RankCardSettings = {
            card: {
                background: background,
                borderRadius: 20,
            },
            userImage: {
                src: userImage,
                width: 150,
                height: 150,
                borderRadius: 50,
                top: 40,
                left: 40
            },
            textBar: {
                width: 600,
                height: 40,
                top: 120,
                left: 350,
                backgroundColor: "rgba(198, 198, 198, 0.92)",
                borderRadius: 15,
                percentage: (textLevelCurrentXP / textLevelTotalXP) * 100,
                color: "rgb(17, 11, 32)",
                textColor: "black",
                border: {
                    size: 3,
                    color: "rgba(198, 198, 198, 0.92)",
                },
                text: `${textLevelCurrentXP} / ${textLevelTotalXP}`,
                data: {
                    level: textLevel,
                    rank: textRank,
                    totalXp: textTotalXP,
                },
                levelOffset: 76,
                icon: {
                    spaceFromLevel: 62,
                    src: icons.chat,
                    size: 45
                }
            },
            voiceBar: {
                width: 600,
                height: 40,
                top: 220,
                left: 350,
                backgroundColor: "rgba(198, 198, 198, 0.92)",
                borderRadius: 15,
                percentage: (voiceLevelCurrentXP / voiceLevelTotalXP) * 100,
                color: "rgb(17, 11, 32)",
                textColor: "black",
                border: {
                    size: 3,
                    color: "rgba(198, 198, 198, 0.92)",
                },
                text: `${voiceLevelCurrentXP} / ${voiceLevelTotalXP}`,
                levelOffset: 76,
                data: {
                    level: voiceLevel,
                    rank: voiceRank,
                    totalXp: voiceTotalXP,
                },
                icon: {
                    spaceFromLevel: 65,
                    src: icons.voice,
                    size: 60
                }
            },
            username: {
                text: username,
                color: "white",
                fontSize: 30,
                top: null,
                left: null,
                marginTop: 35
            },
            guild: {
                icon: {
                    src: guildImage,
                    width: 50,
                    height: 50,
                    top: 10,
                    left: canvasWidth - 70,
                    radius: 50
                },
                text: {
                    text: guildName,
                    color: "white",
                    fontSize: 30,
                    top: 40,
                    left: 650
                }
            }
        };

        const bgImage = await loadImageFromUrl(settings.card.background);
        const profileImage = await loadImageFromUrl(settings.userImage.src);
        const guildIcon = settings.guild.icon.src
            ? await loadImageFromUrl(settings.guild.icon.src)
            : undefined;
        const textBarIcon = await loadImage(settings.textBar.icon.src);
        const voiceBarIcon = await loadImage(settings.voiceBar.icon.src);

        ctx.save();
        roundedRect(ctx, 0, 0, canvasWidth, canvasHeight, settings.card.borderRadius);
        ctx.clip();
        ctx.drawImage(bgImage, 0, 0, canvasWidth, canvasHeight);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(
            settings.userImage.left + settings.userImage.width / 2,
            settings.userImage.top + settings.userImage.height / 2,
            settings.userImage.width / 2,
            0,
            Math.PI * 2
        );
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(profileImage,
            settings.userImage.left,
            settings.userImage.top,
            settings.userImage.width,
            settings.userImage.height
        );
        ctx.restore();

        const usernameX = settings.userImage.left + (settings.userImage.width / 2);
        const usernameY = settings.userImage.top + settings.userImage.height + (settings.username.marginTop || 0);
        ctx.fillStyle = settings.username.color;
        ctx.font = `${settings.username.fontSize}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(settings.username.text, usernameX, usernameY);

        if (guildIcon) {
            ctx.save();
            const guildRadius = (settings.guild.icon.radius / 100) *
                Math.min(settings.guild.icon.width, settings.guild.icon.height);
            ctx.beginPath();
            ctx.arc(
                settings.guild.icon.left + settings.guild.icon.width / 2,
                settings.guild.icon.top + settings.guild.icon.height / 2,
                guildRadius,
                0,
                Math.PI * 2
            );
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(guildIcon,
                settings.guild.icon.left,
                settings.guild.icon.top,
                settings.guild.icon.width,
                settings.guild.icon.height
            );
            ctx.restore();
        }

        ctx.fillStyle = settings.guild.text.color;
        ctx.font = `${settings.guild.text.fontSize}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(settings.guild.text.text, settings.guild.text.left, settings.guild.text.top);

        function drawProgressBar(barSettings: ProgressBarSettings, iconImage: any): void {
            ctx.save();

            ctx.fillStyle = "white";
            ctx.font = `bold 32px ${fontFamily}`;
            ctx.textAlign = "right";
            ctx.textBaseline = "middle";
            const levelTextX = barSettings.left - barSettings.levelOffset;
            const levelTextY = barSettings.top + (barSettings.height / 2);
            ctx.fillText(barSettings.data.level.toString(), levelTextX, levelTextY);

            const iconSize = barSettings.icon.size;
            const iconX = levelTextX + (barSettings.icon.spaceFromLevel || 0) - iconSize;
            const iconY = levelTextY - (iconSize / 2);
            ctx.drawImage(iconImage, iconX, iconY, iconSize, iconSize);

            ctx.fillStyle = "white";
            ctx.font = `bold 16px ${fontFamily}`;
            ctx.textAlign = "left";
            ctx.textBaseline = "bottom";
            ctx.fillText(
                `${translate({ to: language, key: "commands.leveling.rank.rank" })} #${barSettings.data.rank}`,
                barSettings.left,
                barSettings.top - 5
            );

            ctx.fillStyle = "white";
            ctx.font = `bold 16px ${fontFamily}`;
            ctx.textAlign = "right";
            ctx.textBaseline = "bottom";
            ctx.fillText(
                `${translate({ to: language, key: "commands.leveling.rank.totalxp" })}: ${barSettings.data.totalXp.toLocaleString()}`,
                barSettings.left + barSettings.width,
                barSettings.top - 5
            );

            roundedRect(ctx, barSettings.left, barSettings.top,
                barSettings.width, barSettings.height, barSettings.borderRadius);
            ctx.fillStyle = barSettings.backgroundColor;
            ctx.fill();

            const filledWidth = (barSettings.percentage / 100) * barSettings.width;
            roundedRect(ctx, barSettings.left, barSettings.top,
                filledWidth, barSettings.height, barSettings.borderRadius);
            ctx.fillStyle = barSettings.color;
            ctx.fill();

            roundedRect(ctx, barSettings.left, barSettings.top,
                barSettings.width, barSettings.height, barSettings.borderRadius);
            ctx.strokeStyle = barSettings.border.color;
            ctx.lineWidth = barSettings.border.size;
            ctx.stroke();

            ctx.fillStyle = barSettings.textColor;
            ctx.font = `bold 20px ${fontFamily}`;
            ctx.textBaseline = "middle";
            ctx.textAlign = "center";
            ctx.fillText(
                barSettings.text,
                barSettings.left + (barSettings.width / 2),
                barSettings.top + (barSettings.height / 2)
            );

            ctx.save();
            roundedRect(ctx, barSettings.left, barSettings.top,
                filledWidth, barSettings.height, barSettings.borderRadius);
            ctx.clip();
            ctx.fillStyle = barSettings.backgroundColor;
            ctx.fillText(
                barSettings.text,
                barSettings.left + (barSettings.width / 2),
                barSettings.top + (barSettings.height / 2)
            );
            ctx.restore();

            ctx.restore();
        }

        drawProgressBar(settings.textBar, textBarIcon);
        drawProgressBar(settings.voiceBar, voiceBarIcon);

        return canvas.toBuffer('image/png');
    } catch (err) {
        console.error("Failed to create profile card:", err);
    }
}
