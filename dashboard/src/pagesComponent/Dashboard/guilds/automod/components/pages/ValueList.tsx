"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ValueList({
    label,
    placeholder,
    values,
    onToggle,
}: {
    label: string;
    placeholder: string;
    values: string[];
    onToggle: (value: string) => void;
}) {
    const t = useTranslations("dashboard.automod-page");
    const [value, setValue] = useState("");
    return (
        <div className="space-y-3">
            <label
                htmlFor="automod-list-value"
                className="text-sm font-medium text-foreground"
            >
                {label}
            </label>
            {values.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {values.map((item) => (
                        <span
                            key={item}
                            className="inline-flex max-w-full items-center gap-1 rounded-lg bg-secondary ps-3 text-sm"
                        >
                            <span className="truncate" dir="auto">
                                {item}
                            </span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={t("removeValue", { value: item })}
                                onClick={() => onToggle(item)}
                            >
                                <X />
                            </Button>
                        </span>
                    ))}
                </div>
            )}
            <form
                className="flex gap-2"
                onSubmit={(event) => {
                    event.preventDefault();
                    const next = value.trim();
                    if (next.length > 3 && !values.includes(next)) {
                        onToggle(next);
                        setValue("");
                    }
                }}
            >
                <Input
                    id="automod-list-value"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    placeholder={placeholder}
                    className="min-w-0 flex-1 rounded-lg"
                />
                <Button
                    type="submit"
                    variant="secondary"
                    disabled={
                        value.trim().length <= 3 ||
                        values.includes(value.trim())
                    }
                >
                    <Plus />
                    {t("addValue")}
                </Button>
            </form>
        </div>
    );
}
