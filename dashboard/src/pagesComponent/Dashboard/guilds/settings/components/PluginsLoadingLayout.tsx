import { Skeleton } from "@/components/ui/skeleton";

export default function PluginsLoadingLayout() {
    return (
        <div className="space-y-10" aria-hidden="true">
            <section>
                <Skeleton className="h-6 w-36 rounded motion-reduce:animate-none" />
                <div className="mt-4 rounded-xl bg-card px-5 sm:px-6">
                    {[0, 1].map((item) => (
                        <div
                            key={item}
                            className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
                        >
                            <div className="space-y-1">
                                <Skeleton className="h-6 w-32 rounded motion-reduce:animate-none" />
                                <Skeleton className="h-6 w-64 max-w-full rounded motion-reduce:animate-none" />
                            </div>
                            <Skeleton className="h-10 w-full shrink-0 rounded-lg motion-reduce:animate-none sm:w-48" />
                        </div>
                    ))}
                </div>
            </section>
            <section>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <Skeleton className="h-7 w-28 rounded motion-reduce:animate-none" />
                    <div className="flex gap-2">
                        <Skeleton className="h-10 w-64 rounded-lg motion-reduce:animate-none" />
                        <Skeleton className="h-10 w-36 rounded-lg motion-reduce:animate-none" />
                    </div>
                </div>
                <Skeleton className="mt-6 h-6 w-36 rounded motion-reduce:animate-none" />
                <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }, (_, index) => (
                        <div
                            key={index}
                            className="flex gap-3 rounded-xl bg-card p-5"
                        >
                            <Skeleton className="size-10 shrink-0 rounded-lg motion-reduce:animate-none" />
                            <div className="flex-1 space-y-1">
                                <Skeleton className="h-6 w-3/4 rounded motion-reduce:animate-none" />
                                <Skeleton className="h-6 w-full rounded motion-reduce:animate-none" />
                            </div>
                            <Skeleton className="mt-1 h-6 w-11 shrink-0 rounded-full motion-reduce:animate-none" />
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
