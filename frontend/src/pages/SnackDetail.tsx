import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Bike, CheckCircle2, Footprints, Sparkles, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import FoodImage from '../FoodImage'
import { fetchExerciseForSnack } from '../api'
import { GradeBadge } from '../components/GradeBadge'
import { DetailSkeleton } from '../components/Skeletons'
import { scaleNutrient } from '../components/SnackCard'
import { SugarCubeVisualizer } from '../components/SugarCubeVisualizer'
import { useToast } from '../components/Toast'
import { useSnackDetail, useSnackSwaps } from '../hooks/useSnacks'
import { useSwapLog } from '../hooks/useSwapLog'

export function SnackDetail() {
  const { id } = useParams()
  const [perServing, setPerServing] = useState(false)
  const { showToast } = useToast()

  const { data: snack, isLoading, isError } = useSnackDetail(id)
  const { data: swapData } = useSnackSwaps(snack?.id)
  const { data: exercise } = useQuery({
    queryKey: ['snack-exercise', snack?.id],
    queryFn: ({ signal }) => fetchExerciseForSnack(snack!.id, signal),
    enabled: Boolean(snack?.id)
  })
  const { logSwap, isLogging } = useSwapLog()

  if (isLoading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10">
        <DetailSkeleton />
      </main>
    )
  }

  if (isError || !snack) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-stone-200 bg-white p-10 dark:border-zinc-800 dark:bg-zinc-900">
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">Snack not found</h1>
          <p className="mt-2 text-sm text-zinc-500">
            This snack profile does not exist or could not be loaded.
          </p>
          <Link
            to="/snacks"
            className="mt-6 inline-block rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white"
          >
            Back to snack library
          </Link>
        </div>
      </main>
    )
  }

  const servingLabel = perServing ? snack.standard_serving_label : snack.serving_size
  const nutrients = [
    ['Calories', scaleNutrient(snack.calories, snack.standard_serving_grams, perServing), 'kcal'],
    ['Protein', scaleNutrient(snack.protein, snack.standard_serving_grams, perServing), 'g'],
    ['Carbs', scaleNutrient(snack.carbohydrates, snack.standard_serving_grams, perServing), 'g'],
    ['Total Fat', scaleNutrient(snack.total_fat, snack.standard_serving_grams, perServing), 'g'],
    ['Saturated Fat', scaleNutrient(snack.saturated_fat, snack.standard_serving_grams, perServing), 'g'],
    ['Sugar', scaleNutrient(snack.sugar, snack.standard_serving_grams, perServing), 'g'],
    ['Fiber', scaleNutrient(snack.fiber, snack.standard_serving_grams, perServing), 'g'],
    ['Sodium', scaleNutrient(snack.sodium, snack.standard_serving_grams, perServing), 'mg']
  ] as const

  const sugarForDisplay = scaleNutrient(snack.sugar, snack.standard_serving_grams, perServing)

  const handleQuickLog = async (altId: number) => {
    const alt = swapData?.recommendations.find(r => r.id === altId)
    if (!alt) return
    try {
      const res = await logSwap({ original: snack, alternative: alt })
      showToast(res.warning || `${alt.name} swap logged!`, res.warning ? 'warning' : 'success')
    } catch {
      showToast('Could not log swap right now.', 'error')
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <Link to="/snacks" className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
        <ArrowLeft className="h-4 w-4" /> Back to snacks
      </Link>

      <section className="grid items-center gap-8 md:grid-cols-2">
        <div className="relative h-80 overflow-hidden rounded-3xl border border-stone-200 bg-stone-100 dark:border-zinc-800 dark:bg-zinc-800">
          <FoodImage name={snack.name} alt={snack.name} fallbackSrc={snack.image_url} className="h-full w-full object-cover" />
          <div className="absolute top-4 right-4">
            <GradeBadge grade={snack.grade} trafficLight={snack.trafficLight} showLabel size="lg" />
          </div>
        </div>

        <div>
          <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
            {snack.category} · {servingLabel}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-900 sm:text-5xl dark:text-zinc-100">
            {snack.name}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            {snack.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {[...snack.texture_tags, ...snack.flavor_tags].map(tag => (
              <span key={tag} className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                #{tag}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to={`/compare?left=${snack.id}`} className="rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-800">
              Compare
            </Link>
            <Link to={`/swaps?snack=${snack.id}`} className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
              Find healthier swap
            </Link>
            <button
              type="button"
              onClick={() => setPerServing(p => !p)}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              Switch to {perServing ? snack.serving_size : snack.standard_serving_label}
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {nutrients.map(([label, val, unit]) => (
          <div key={label} className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
            <p className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
              {val}
              <span className="ml-1 text-xs font-semibold text-zinc-400">{unit}</span>
            </p>
          </div>
        ))}
      </section>

      {(snack.is_beverage || snack.sugar >= 4) && (
        <SugarCubeVisualizer sugarGrams={sugarForDisplay} label={servingLabel} />
      )}

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
            Why this grade? (FSANZ Nutri-Score)
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
            Score {snack.score} = {snack.nutriScore.negativePoints} N − {snack.nutriScore.positivePoints} P
          </h2>
          <div className="mt-4 space-y-2.5">
            {snack.nutriScore.breakdown.map(item => (
              <div key={item.label} className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2 text-xs dark:bg-zinc-800/70">
                <div>
                  <strong className="text-zinc-900 dark:text-zinc-100">{item.label}</strong>
                  <span className="ml-2 text-zinc-500">
                    ({item.value} {item.unit})
                  </span>
                  <p className="text-[11px] text-zinc-500">{item.note}</p>
                </div>
                <span
                  className={`rounded-lg px-2 py-1 font-extrabold ${
                    item.type === 'negative'
                      ? item.points >= 5
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                        : 'bg-stone-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200'
                      : item.points > 0
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                        : 'bg-stone-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200'
                  }`}
                >
                  {item.type === 'negative' ? `+${item.points} N` : `-${item.points} P`}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
              Ingredients
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-zinc-900 dark:text-zinc-100">What&apos;s inside</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{snack.ingredients}</p>
            <div className="mt-4 rounded-xl bg-stone-100 p-3 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              Standardized to {snack.serving_size}. Standard serving: {snack.standard_serving_label}.
            </div>
          </div>

          {exercise && (
            <div className="rounded-2xl bg-zinc-900 p-6 text-white dark:bg-zinc-800">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-amber-300 uppercase">
                <Zap className="h-4 w-4" /> Exercise Equivalency (70kg adult)
              </div>
              <p className="mt-2 text-sm text-zinc-300">{exercise.summary}</p>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-zinc-800 p-3 dark:bg-zinc-900">
                  <Footprints className="mx-auto h-5 w-5 text-violet-300" />
                  <strong className="mt-1 block text-lg">{exercise.walkingMinutes}m</strong>
                  <span className="text-[11px] text-zinc-400">Walking</span>
                </div>
                <div className="rounded-xl bg-zinc-800 p-3 dark:bg-zinc-900">
                  <Zap className="mx-auto h-5 w-5 text-amber-300" />
                  <strong className="mt-1 block text-lg">{exercise.joggingMinutes}m</strong>
                  <span className="text-[11px] text-zinc-400">Jogging</span>
                </div>
                <div className="rounded-xl bg-zinc-800 p-3 dark:bg-zinc-900">
                  <Bike className="mx-auto h-5 w-5 text-emerald-300" />
                  <strong className="mt-1 block text-lg">{exercise.cyclingMinutes}m</strong>
                  <span className="text-[11px] text-zinc-400">Cycling</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {swapData && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
                Smart Swap Recommender
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                Healthier alternatives
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{swapData.message}</p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {swapData.recommendations.map(rec => (
              <article key={rec.id} className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center justify-between">
                  <Link to={`/snacks/${rec.id}`} className="font-extrabold text-zinc-900 hover:underline dark:text-zinc-100">
                    {rec.name}
                  </Link>
                  <GradeBadge grade={rec.grade} trafficLight={rec.trafficLight} size="sm" />
                </div>
                <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {rec.benefit}
                </p>
                <p className="mt-2 flex items-start gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-600" />
                  <span>{rec.whySwap}</span>
                </p>
                <div className="mt-auto flex gap-2 pt-4">
                  <button
                    type="button"
                    disabled={isLogging}
                    onClick={() => void handleQuickLog(rec.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-violet-700 px-3 py-2 text-xs font-bold text-white hover:bg-violet-800 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> I Swapped This!
                  </button>
                  <Link
                    to={`/compare?left=${snack.id}&right=${rec.id}`}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-bold text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    Compare
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
