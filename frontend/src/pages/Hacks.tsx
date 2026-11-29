import { useQuery } from '@tanstack/react-query'
import { Clock3, IndianRupee, Leaf } from 'lucide-react'
import FoodImage from '../FoodImage'
import { fetchHacks } from '../api'
import { CardGridSkeleton } from '../components/Skeletons'

export function Hacks() {
  const { data: hacks = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['snack-hacks'],
    queryFn: ({ signal }) => fetchHacks(signal)
  })

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div>
        <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
          Hostel Friendly
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-zinc-900 sm:text-4xl dark:text-zinc-100">
          Hostel Room Snack Hacks
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          No-cooking, low-cost (₹20–₹35) snacks you can assemble in minutes.
        </p>
      </div>

      {isError ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <p className="text-sm font-semibold">Could not load snack hacks.</p>
          <button type="button" onClick={() => void refetch()} className="mt-3 rounded-xl bg-violet-700 px-4 py-2 text-xs font-bold text-white">
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <CardGridSkeleton count={4} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {hacks.map(hack => (
            <article
              key={hack.id}
              className="grid overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm sm:grid-cols-[200px_1fr] dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="h-48 sm:h-full">
                <FoodImage name={hack.name} alt={hack.name} fallbackSrc={hack.image_url} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap gap-2 text-xs font-bold text-violet-700 dark:text-violet-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-3.5 w-3.5" /> {hack.minutes} min
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <IndianRupee className="h-3.5 w-3.5" /> {hack.cost_inr}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
                    {hack.name}
                  </h2>
                  <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <strong className="text-zinc-900 dark:text-zinc-200">Ingredients:</strong> {hack.ingredients}
                  </p>
                  <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <strong className="text-zinc-900 dark:text-zinc-200">Prep:</strong> {hack.preparation}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <Leaf className="h-4 w-4 shrink-0" />
                  <span>{hack.convenience}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}
