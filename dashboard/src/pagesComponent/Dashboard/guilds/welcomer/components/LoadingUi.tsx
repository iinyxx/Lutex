"use client";
import { Skeleton } from "@/components/ui/skeleton";
export default function WelcomerLoadingUi() {
    return (
        <div className="space-y-5" aria-busy="true">
            <div className="flex gap-3 border-b border-border/50 pb-3">
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-8 w-28" />
            </div>
            {[0, 1].map((section) => (
                <div key={section} className="space-y-5 rounded-xl bg-card p-5">
                    <div className="flex justify-between gap-4">
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-36" />
                            <Skeleton className="h-4 w-56 max-w-full" />
                        </div>
                        <Skeleton className="h-6 w-11 rounded-full" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Skeleton className="h-10 w-full rounded-lg" />
                        <Skeleton className="h-10 w-full rounded-lg" />
                    </div>
                    <Skeleton className="h-32 w-full rounded-lg" />
                </div>
            ))}
            <div className="space-y-4 rounded-xl bg-card p-5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="aspect-[2.2] w-full max-w-xl rounded-lg" />
            </div>
        </div>
    );
}
