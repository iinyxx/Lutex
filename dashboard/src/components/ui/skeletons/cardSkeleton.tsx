import { Skeleton } from "./skeleton";

type SkeletonCardProps = React.HTMLAttributes<HTMLDivElement>;

export function SkeletonCard(props: SkeletonCardProps) {
    return (
        <div className="flex flex-col space-y-3">
            <Skeleton className="h-[125px] rounded-xl" {...props} />
            <div className="space-y-2">
                <Skeleton className="h-4 " />
                <Skeleton className="h-4" />
            </div>
        </div>
    );
}
