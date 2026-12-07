"use client";
import { Skeleton } from "@/components/ui/skeleton";
export default function EmbedLoadingUi() {
    return (
        <div className="space-y-5" aria-busy="true">
            <div className="flex justify-end">
                <Skeleton className="h-9 w-36 rounded-lg" />
            </div>
            <Skeleton className="h-10 w-full max-w-md rounded-lg" />
            <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                {[0, 1, 2, 3].map((row) => (
                    <div
                        key={row}
                        className="flex items-center gap-3 border-b border-border/50 px-5 py-4 last:border-0"
                    >
                        <Skeleton className="h-9 w-1" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-36" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                        <Skeleton className="size-8 rounded-lg" />
                        <Skeleton className="size-8 rounded-lg" />
                    </div>
                ))}
            </div>
        </div>
    );
}
