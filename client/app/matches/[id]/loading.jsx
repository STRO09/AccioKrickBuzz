import { Skeleton } from "@/components/common/skeleton/Skeleton";

export default function MatchDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
      <Skeleton className="h-5 w-28" />
      <Skeleton className="h-44 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <div className="grid gap-4 lg:grid-cols-12">
        <Skeleton className="hidden h-80 rounded-xl lg:col-span-3 lg:block" />
        <Skeleton className="h-96 rounded-xl lg:col-span-6" />
        <Skeleton className="hidden h-80 rounded-xl lg:col-span-3 lg:block" />
      </div>
    </div>
  );
}
