export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-8 p-4 lg:p-8" aria-busy="true">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="bg-muted h-8 w-48 animate-pulse rounded-lg" />
          <div className="bg-muted h-5 w-80 animate-pulse rounded-lg" />
        </div>
        <div className="bg-muted h-9 w-40 animate-pulse rounded-lg" />
      </div>
      <div>
        <div className="bg-muted mb-4 h-6 w-32 animate-pulse rounded-lg" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-muted h-32 animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
      <div>
        <div className="bg-muted mb-4 h-6 w-48 animate-pulse rounded-lg" />
        <div className="bg-muted h-48 animate-pulse rounded-xl" />
      </div>
    </div>
  );
}
