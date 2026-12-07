import { Skeleton } from "@/components/ui/skeleton";

export default function AutomodLoadingUi() {
    return (
        <div aria-hidden="true" className="space-y-5">
            <div className="space-y-2">
                <Skeleton className="h-6 w-40 rounded-md motion-reduce:animate-none" />
                <Skeleton className="h-4 w-80 max-w-full rounded-md motion-reduce:animate-none" />
            </div>
            <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                {[0, 1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className="flex items-center gap-3 border-b border-border/50 px-4 py-4 last:border-0 sm:px-5"
                    >
                        <Skeleton className="size-9 shrink-0 rounded-lg motion-reduce:animate-none" />
                        <div className="min-w-0 flex-1 space-y-2">
                            <Skeleton className="h-4 w-28 rounded-md motion-reduce:animate-none" />
                            <Skeleton className="h-4 w-2/3 rounded-md motion-reduce:animate-none" />
                        </div>
                        <Skeleton className="h-6 w-11 shrink-0 rounded-full motion-reduce:animate-none" />
                        <Skeleton className="size-8 shrink-0 rounded-lg sm:w-20 motion-reduce:animate-none" />
                    </div>
                ))}
            </div>
        </div>
    );
}
