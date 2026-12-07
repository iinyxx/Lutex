import { Skeleton } from "@/components/ui/skeleton";

export default function AutoRoleLoadingUi() {
    return (
        <div aria-hidden="true" className="space-y-8">
            <section className="space-y-4">
                <div className="space-y-2">
                    <Skeleton className="h-6 w-28 rounded-md motion-reduce:animate-none" />
                    <Skeleton className="h-4 w-64 max-w-full rounded-md motion-reduce:animate-none" />
                </div>
                <div className="grid gap-3 lg:grid-cols-2">
                    {[0, 1].map((item) => (
                        <div
                            key={item}
                            className="flex gap-3 rounded-xl border border-border/60 bg-card p-4 sm:p-5"
                        >
                            <Skeleton className="size-9 shrink-0 rounded-lg motion-reduce:animate-none" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-24 rounded-md motion-reduce:animate-none" />
                                <Skeleton className="h-4 w-40 max-w-full rounded-md motion-reduce:animate-none" />
                            </div>
                            <Skeleton className="h-6 w-11 rounded-full motion-reduce:animate-none" />
                        </div>
                    ))}
                </div>
            </section>
            <section className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-36 rounded-md motion-reduce:animate-none" />
                        <Skeleton className="h-4 w-64 max-w-full rounded-md motion-reduce:animate-none" />
                    </div>
                    <Skeleton className="h-8 w-24 rounded-lg motion-reduce:animate-none" />
                </div>
                <div className="space-y-3 rounded-xl border border-border/60 bg-card px-5 py-8">
                    <Skeleton className="mx-auto size-10 rounded-lg motion-reduce:animate-none" />
                    <Skeleton className="mx-auto h-4 w-40 rounded-md motion-reduce:animate-none" />
                    <Skeleton className="mx-auto h-4 w-56 max-w-full rounded-md motion-reduce:animate-none" />
                </div>
            </section>
        </div>
    );
}
