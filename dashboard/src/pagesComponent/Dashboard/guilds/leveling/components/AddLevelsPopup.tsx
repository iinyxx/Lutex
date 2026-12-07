"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import useLevelingStore from "@/global/store/database/guilds/leveling/LevelingStore";

export default function AddLevelsPopup({
    currentLevelingType: type,
}: {
    currentLevelingType: "text" | "voice";
}) {
    const t = useTranslations(
        "dashboard.leveling-page.text.current-levels.popup",
    );
    const [open, setOpen] = useState(false);
    const [count, setCount] = useState(1);
    const [xp, setXp] = useState(100);
    const [increase, setIncrease] = useState(20);
    const addLevels = useLevelingStore((state) => state.addLevels);
    const remaining = 200;
    return (
        <>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
                <Plus />
                {t("add-levels")}
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t("title")}</DialogTitle>
                        <DialogDescription>
                            {t("description")}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <label
                                    htmlFor="level-count"
                                    className="text-sm font-medium"
                                >
                                    {t("no-lvl")}
                                </label>
                                <Input
                                    id="level-count"
                                    type="number"
                                    min={1}
                                    max={remaining}
                                    value={count}
                                    onChange={(event) =>
                                        setCount(
                                            Math.min(
                                                remaining,
                                                Math.max(
                                                    1,
                                                    Number.parseInt(
                                                        event.target.value,
                                                        10,
                                                    ) || 1,
                                                ),
                                            ),
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <label
                                    htmlFor="level-start-xp"
                                    className="text-sm font-medium"
                                >
                                    {t("xp-between")}
                                </label>
                                <Input
                                    id="level-start-xp"
                                    type="number"
                                    min={1}
                                    value={xp}
                                    onChange={(event) =>
                                        setXp(
                                            Math.min(
                                                Number.MAX_SAFE_INTEGER,
                                                Math.max(
                                                    1,
                                                    Number.parseInt(
                                                        event.target.value,
                                                        10,
                                                    ) || 1,
                                                ),
                                            ),
                                        )
                                    }
                                />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between gap-3">
                                <div>
                                    <p
                                        id="level-increase"
                                        className="text-sm font-medium"
                                    >
                                        {t("increase.title")}
                                    </p>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {t("increase.description")}
                                    </p>
                                </div>
                                <span className="text-sm tabular-nums">
                                    {increase}%
                                </span>
                            </div>
                            <Slider
                                aria-labelledby="level-increase"
                                min={0}
                                max={100}
                                step={1}
                                value={[increase]}
                                onValueChange={(value) => setIncrease(value[0])}
                            />
                        </div>
                        <div className="flex justify-end">
                            <Button
                                onClick={() => {
                                    addLevels(
                                        type,
                                        Math.min(count, remaining),
                                        xp,
                                        increase,
                                    );
                                    setOpen(false);
                                }}
                            >
                                {t("add-levels")}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
