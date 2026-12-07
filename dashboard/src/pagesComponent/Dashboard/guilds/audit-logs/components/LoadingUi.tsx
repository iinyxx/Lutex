import { Skeleton } from "@/components/ui/skeleton";

export default function LogsLoadingUi() {
    return (
        <div aria-hidden="true" className="w-full space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-6 w-32 rounded-md motion-reduce:animate-none" />
                    <Skeleton className="h-4 w-64 max-w-full rounded-md motion-reduce:animate-none" />
                </div>
                <Skeleton className="h-9 w-full rounded-lg sm:w-72 motion-reduce:animate-none" />
            </div>
            <div className="flex gap-4 overflow-hidden border-b border-border/60 pb-3">
                {[0, 1, 2, 3].map((i) => (
                    <Skeleton
                        key={i}
                        className="h-5 w-20 shrink-0 rounded-md motion-reduce:animate-none"
                    />
                ))}
            </div>
            <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="flex items-center gap-3 border-b border-border/50 px-4 py-4 last:border-0 sm:px-5"
                    >
                        <Skeleton className="size-9 shrink-0 rounded-lg motion-reduce:animate-none" />
                        <div className="min-w-0 flex-1 space-y-2">
                            <Skeleton className="h-4 w-28 rounded-md motion-reduce:animate-none" />
                            <Skeleton className="h-4 w-2/3 rounded-md motion-reduce:animate-none" />
                            <Skeleton className="h-3 w-24 rounded-md motion-reduce:animate-none" />
                        </div>
                        <Skeleton className="h-6 w-10 shrink-0 rounded-full motion-reduce:animate-none" />
                        <Skeleton className="h-8 w-8 shrink-0 rounded-lg sm:w-20 motion-reduce:animate-none" />
                    </div>
                ))}
            </div>
        </div>
    );
}
