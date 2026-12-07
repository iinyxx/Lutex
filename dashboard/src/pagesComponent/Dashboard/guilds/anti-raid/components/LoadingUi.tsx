import { Skeleton } from "@/components/ui/skeleton";
export default function RaidLoadingUi() {
    return (
        <div aria-hidden="true" className="space-y-5">
            <div className="space-y-2">
                <Skeleton className="h-6 w-36 rounded-md motion-reduce:animate-none" />
                <Skeleton className="h-4 w-72 max-w-full rounded-md motion-reduce:animate-none" />
            </div>
            <div className="flex gap-4 border-b border-border/60 pb-3">
                <Skeleton className="h-5 w-24 rounded-md motion-reduce:animate-none" />
                <Skeleton className="h-5 w-28 rounded-md motion-reduce:animate-none" />
            </div>
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-28 rounded-md motion-reduce:animate-none" />
                    <Skeleton className="h-4 w-52 rounded-md motion-reduce:animate-none" />
                </div>
                <Skeleton className="h-6 w-11 rounded-full motion-reduce:animate-none" />
            </div>
            {[0, 1, 2].map((item) => (
                <div
                    key={item}
                    className="space-y-4 rounded-xl border border-border/60 bg-card p-5"
                >
                    <Skeleton className="h-5 w-32 rounded-md motion-reduce:animate-none" />
                    <div className="grid gap-4 sm:grid-cols-2">
                        {[0, 1].map((field) => (
                            <div key={field} className="space-y-2">
                                <Skeleton className="h-4 w-24 rounded-md motion-reduce:animate-none" />
                                <Skeleton className="h-10 w-full rounded-lg motion-reduce:animate-none" />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
