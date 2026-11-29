export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading snacks">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="h-44 w-full animate-pulse rounded-xl bg-stone-200 dark:bg-zinc-800" />
          <div className="mt-4 h-3 w-24 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="mt-2 h-5 w-3/4 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="mt-2 h-4 w-full animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
        </div>
      ))}
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading snack details">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="h-80 animate-pulse rounded-2xl bg-stone-200 dark:bg-zinc-800" />
        <div className="space-y-4">
          <div className="h-4 w-32 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
          <div className="h-20 w-full animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  )
}
