function StatSkeleton() {
  return <div className="shimmer h-28 rounded-[1.5rem]" />;
}

export default function Loading() {
  return (
    <div className="shell space-y-10 pb-16 pt-8 md:pt-12">
      <div className="shimmer h-[380px] rounded-[2rem]" />
      <div className="grid gap-4 md:grid-cols-3">
        <StatSkeleton />
        <StatSkeleton />
        <StatSkeleton />
      </div>
      <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="shimmer h-[420px] rounded-[2rem]" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="shimmer h-[320px] rounded-[1.75rem]" />
          ))}
        </div>
      </div>
    </div>
  );
}
