"use client";

import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingProtectionUI() {
    return (
        <div
            className="overflow-hidden rounded-xl border border-border/60 bg-card"
            aria-busy="true"
        >
            {Array.from({ length: 8 }).map((_, index) => (
                <div
                    key={index}
                    className="flex items-center gap-3 border-b border-border/50 px-4 py-4 last:border-0 sm:px-5"
                >
                    <Skeleton className="size-9 shrink-0 rounded-lg" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-48 max-w-full" />
                    </div>
                    <Skeleton className="h-6 w-11 rounded-full" />
                    <Skeleton className="hidden h-8 w-20 rounded-lg sm:block" />
                </div>
            ))}
        </div>
    );
}
