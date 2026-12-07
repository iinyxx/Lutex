"use client";

import LevelingCurrentLevelsComponent from "./CurrentLevels";
import MainSettingsLevelingComponent from "./MainSettings";
import LevelingMessageComponent from "./MessageSettings";
import LevelingXPRateComponent from "./XPRate";

export default function MainLevelingComponentHandler({
    currentLevelingType,
}: {
    currentLevelingType: "text" | "voice";
}) {
    return (
        <div className="flex flex-col gap-5">
            <MainSettingsLevelingComponent
                currentLevelingType={currentLevelingType}
            />

            <LevelingXPRateComponent
                currentLevelingType={currentLevelingType}
            />

            <LevelingMessageComponent
                currentLevelingType={currentLevelingType}
            />

            <LevelingCurrentLevelsComponent
                currentLevelingType={currentLevelingType}
            />
        </div>
    );
}
