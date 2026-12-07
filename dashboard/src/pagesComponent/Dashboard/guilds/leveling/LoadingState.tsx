"use client";
import { Skeleton } from "@/components/ui/skeleton";
export default function LevelingLoadingState() {
    return (
        <div className="space-y-5" aria-busy="true">
            <div className="flex gap-3 border-b border-border/50 pb-3">
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-8 w-28" />
            </div>
            {[0, 1, 2, 3].map((item) => (
                <div key={item} className="space-y-5 rounded-xl bg-card p-5">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-56 max-w-full" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Skeleton className="h-10 w-full rounded-lg" />
                        <Skeleton className="h-10 w-full rounded-lg" />
                    </div>
                </div>
            ))}
        </div>
    );
}
