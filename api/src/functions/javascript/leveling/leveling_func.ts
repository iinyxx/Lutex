import xpData from "@json/globalXP.json"

export default function calculateLevel(xp: number) {
    const xpThresholds = Object.values(xpData.xp[0]);
    for (let i = xpThresholds.length - 1; i >= 0; i--) {
        if (xp >= xpThresholds[i]) {
            const currentXP = xp - xpThresholds[i];
            const remainingXP = xpThresholds[i + 1] - xp;
            const totalXPToNextLevel = xpThresholds[i + 1] - xpThresholds[i];

            return {
                level: i,
                currentXP,
                remainingXP,
                totalXPToNextLevel
            };
        }
    }

    return {
        level: 0,
        currentXP: 0,
        remainingXP: xpThresholds[0],
        totalXPToNextLevel: xpThresholds[0]
    };
}