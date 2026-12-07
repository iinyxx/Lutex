import { LevelingConfig } from "@schemas/lutex/server/server_levels.schema";

interface FunctionOption {
    xp: number;
    levels: LevelingConfig[];
}

interface EnhancedLevelingConfig extends LevelingConfig {
    level: number;
    totalXP: number;
}

interface ResponseOption {
    level: number;
    xp: number;
    oldLevel: EnhancedLevelingConfig | null;
    nextLevel: EnhancedLevelingConfig | null;
    nextLevelRole: EnhancedLevelingConfig | null;
    oldLevelRole: EnhancedLevelingConfig | null;
    currentLevelRole: EnhancedLevelingConfig | null;
    currentLevelOptions: EnhancedLevelingConfig;
}

export default function GetLevelInformationFromXp({ xp, levels }: FunctionOption): ResponseOption {
    const plainLevels = levels.map(level => {
        if (level && typeof (level as any).toObject === "function") {
            return (level as any).toObject();
        }
        return level;
    });

    const enhancedLevels: EnhancedLevelingConfig[] = [
        { level: 0, totalXP: 0, xp: 0, reward: "" },
        ...plainLevels.map((level, index) => ({
            ...level,
            level: index + 1,
            totalXP: plainLevels.slice(0, index + 1).reduce((acc, currentLevel) => acc + currentLevel.xp, 0)
        }))
    ];

    const currentLevelIndex = enhancedLevels.findIndex((level) => xp < level.totalXP) - 1

    const currentLevel = currentLevelIndex <= -1 ? enhancedLevels[levels.length] : enhancedLevels[currentLevelIndex]

    const oldLevel = currentLevelIndex <= -1 ? enhancedLevels[levels.length - 1] : enhancedLevels[currentLevelIndex - 1]?.level > 0 && currentLevel.level > 0 ? enhancedLevels[currentLevelIndex - 1] : null

    const nextLevel = enhancedLevels[currentLevelIndex + 1]


    const currentLevelRole = currentLevel.reward.length > 0 ? currentLevel : enhancedLevels.slice(0, currentLevelIndex).reverse().find((level) => level.reward.length > 0) ?? null

    const oldLevelRole = enhancedLevels.slice(0, currentLevelRole ? currentLevelRole?.level : currentLevelIndex).reverse().find((level) => level.reward.length > 0) ?? null

    const nextLevelRole = nextLevel?.level ? enhancedLevels.slice(currentLevelIndex + 1).find((level) => level.reward.length > 0) ?? null : null

    const currentLevelXp = xp - (currentLevel?.totalXP ?? 0);

    return {
        level: currentLevel.level,
        xp: currentLevelXp,
        oldLevel,
        nextLevel,
        nextLevelRole,
        oldLevelRole,
        currentLevelRole,
        currentLevelOptions: currentLevel,
    };
}
