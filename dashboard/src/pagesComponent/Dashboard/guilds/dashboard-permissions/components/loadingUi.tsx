"use client";
import { Skeleton } from "@/components/ui/skeleton";
export default function DashPermsLoadingUi() {
    return (
        <div className="space-y-5" aria-busy="true">
            <div className="space-y-2 rounded-xl bg-card p-5">
                <Skeleton className="h-4 w-full max-w-lg" />
                <Skeleton className="h-4 w-3/4 max-w-md" />
            </div>
            <Skeleton className="h-10 w-full max-w-md rounded-lg" />
            {[0, 1].map((section) => (
                <div key={section} className="space-y-3">
                    <Skeleton className="h-4 w-32" />
                    <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                        {[0, 1, 2].map((row) => (
                            <div
                                key={row}
                                className="flex items-center gap-3 border-b border-border/50 px-5 py-4 last:border-0"
                            >
                                <Skeleton className="size-9 shrink-0 rounded-lg" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-36" />
                                    <Skeleton className="h-4 w-28" />
                                </div>
                                <Skeleton className="size-4" />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
