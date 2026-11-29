import { ArrowLeftRight, CheckCircle2, Leaf, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FoodImage from '../FoodImage'
import { GradeBadge } from '../components/GradeBadge'
import { CardGridSkeleton } from '../components/Skeletons'
import { useToast } from '../components/Toast'
import { useSnackSwaps, useSnacks } from '../hooks/useSnacks'
import { useSwapLog } from '../hooks/useSwapLog'
import type { SwapRecommendation } from '../types'

export function Swaps() {
  const [params] = useSearchParams()
  const [selected, setSelected] = useState(params.get('snack') || '')
  const { showToast } = useToast()

  const { data: listData } = useSnacks({ page: 1, limit: 50, sort: 'name' })
  const snacks = listData?.data ?? []

  const { data: swapData, isLoading, isError, refetch } = useSnackSwaps(selected || undefined)
  const { logSwap, isLogging } = useSwapLog()

  const handleLog = async (rec: SwapRecommendation) => {
    if (!swapData?.original) return
    try {
      const res = await logSwap({ original: swapData.original, alternative: rec })
      showToast(
        res.warning || `${rec.name} swap saved to your dashboard!`,
        res.warning ? 'warning' : 'success'
      )
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        (err as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message
      showToast(msg || 'Could not log this swap. Please try again.', 'error')
    }
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div>
        <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
          Swap Recommender
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-zinc-900 sm:text-4xl dark:text-zinc-100">
          Find your smarter swap
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Matched by texture, flavor tags, and Euclidean nutritional distance.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-end dark:border-zinc-800 dark:bg-zinc-900">
        <label className="flex flex-1 flex-col gap-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-300">
          My current snack
          <select
            value={selected}
            onChange={e => setSelected(e.target.value)}
            className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="">Choose a snack (e.g. Samosa, Potato Chips, Cola)</option>
            {snacks.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} (Grade {s.grade})
              </option>
            ))}
          </select>
        </label>
        <ArrowLeftRight className="hidden h-5 w-5 text-violet-600 sm:mb-3 sm:block" />
      </div>

      {!selected ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <Leaf className="mx-auto h-8 w-8 text-violet-600" />
          <h2 className="mt-3 text-lg font-bold text-zinc-900 dark:text-zinc-100">Choose a snack to begin</h2>
          <p className="mt-1 text-sm text-zinc-500">Select any snack above to see 2–3 healthier swaps.</p>
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <h3 className="font-bold text-zinc-900 dark:text-zinc-100">Recommendations unavailable</h3>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 rounded-xl bg-violet-700 px-4 py-2 text-xs font-bold text-white"
          >
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <CardGridSkeleton count={3} />
      ) : swapData ? (
        <div className="space-y-5">
          <div
            className={`rounded-2xl border p-4 text-sm font-semibold ${
              swapData.isAlreadyHealthy
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-violet-200 bg-violet-50 text-violet-900 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200'
            }`}
          >
            {swapData.message}
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {swapData.recommendations.map(rec => {
              const d = rec.differences
              return (
                <article
                  key={rec.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="relative h-44 bg-stone-100 dark:bg-zinc-800">
                    <FoodImage name={rec.name} alt={rec.name} fallbackSrc={rec.image_url} className="h-full w-full object-cover" />
                    <div className="absolute top-3 right-3">
                      <GradeBadge grade={rec.grade} trafficLight={rec.trafficLight} size="sm" />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[11px] font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
                      {rec.category}
                    </span>
                    <h3 className="mt-1 text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                      <Link to={`/snacks/${rec.id}`} className="hover:underline">
                        {rec.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {rec.benefit}
                    </p>
                    <p className="mt-2 flex items-start gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-600" />
                      <span>{rec.whySwap}</span>
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-stone-50 p-2.5 dark:bg-zinc-800">
                        <span className="block text-[11px] text-zinc-500">Calories</span>
                        <strong className={d.calories <= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                          {d.calories > 0 ? `+${d.calories}` : d.calories} kcal
                        </strong>
                      </div>
                      <div className="rounded-xl bg-stone-50 p-2.5 dark:bg-zinc-800">
                        <span className="block text-[11px] text-zinc-500">Protein</span>
                        <strong className={d.protein >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                          {d.protein > 0 ? `+${d.protein}` : d.protein}g
                        </strong>
                      </div>
                      <div className="rounded-xl bg-stone-50 p-2.5 dark:bg-zinc-800">
                        <span className="block text-[11px] text-zinc-500">Sugar</span>
                        <strong className={d.sugar <= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                          {d.sugar > 0 ? `+${d.sugar}` : d.sugar}g
                        </strong>
                      </div>
                      <div className="rounded-xl bg-stone-50 p-2.5 dark:bg-zinc-800">
                        <span className="block text-[11px] text-zinc-500">Sat. Fat</span>
                        <strong className={d.saturated_fat <= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                          {d.saturatedFatPct !== null ? `${d.saturatedFatPct}%` : `${d.saturated_fat}g`}
                        </strong>
                      </div>
                    </div>

                    <div className="mt-auto flex gap-2 pt-4">
                      <button
                        type="button"
                        disabled={isLogging}
                        onClick={() => void handleLog(rec)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-violet-700 px-3 py-2.5 text-xs font-bold text-white hover:bg-violet-800 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" /> I Swapped This!
                      </button>
                      <Link
                        to={`/compare?left=${swapData.original.id}&right=${rec.id}`}
                        className="rounded-xl border border-stone-200 px-3 py-2.5 text-xs font-bold text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:text-zinc-300"
                      >
                        Compare
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      ) : null}
    </main>
  )
}
