import { useQuery } from '@tanstack/react-query'
import {
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip
} from 'chart.js'
import { AlertTriangle, ArrowLeftRight, Leaf } from 'lucide-react'
import { useState } from 'react'
import { Radar } from 'react-chartjs-2'
import { useSearchParams } from 'react-router-dom'
import FoodImage from '../FoodImage'
import { fetchCompare } from '../api'
import { GradeBadge } from '../components/GradeBadge'
import { scaleNutrient } from '../components/SnackCard'
import { useSnacks } from '../hooks/useSnacks'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

export function Compare() {
  const [params] = useSearchParams()
  const [leftId, setLeftId] = useState(params.get('left') || '')
  const [rightId, setRightId] = useState(params.get('right') || '')
  const [perServing, setPerServing] = useState(false)

  const { data: listData } = useSnacks({ page: 1, limit: 50, sort: 'name' })
  const snacks = listData?.data ?? []

  const isSameSnack = Boolean(leftId && rightId && leftId === rightId)

  const { data: comparison, isLoading } = useQuery({
    queryKey: ['compare', leftId, rightId],
    queryFn: ({ signal }) => fetchCompare(leftId, rightId, signal),
    enabled: Boolean(leftId && rightId && !isSameSnack)
  })

  const left = comparison?.original
  const right = comparison?.alternative

  // Normalize metrics on 0-100 scale for Radar chart clarity
  const radarData =
    left && right
      ? {
          labels: ['Calories', 'Sugar', 'Sat. Fat', 'Sodium', 'Protein', 'Fiber'],
          datasets: [
            {
              label: left.name,
              data: [
                Math.min(100, Math.round((left.calories / 600) * 100)),
                Math.min(100, Math.round((left.sugar / 50) * 100)),
                Math.min(100, Math.round((left.saturated_fat / 20) * 100)),
                Math.min(100, Math.round((left.sodium / 1000) * 100)),
                Math.min(100, Math.round((left.protein / 25) * 100)),
                Math.min(100, Math.round((left.fiber / 18) * 100))
              ],
              backgroundColor: 'rgba(225, 29, 72, 0.18)',
              borderColor: 'rgb(225, 29, 72)',
              borderWidth: 2
            },
            {
              label: right.name,
              data: [
                Math.min(100, Math.round((right.calories / 600) * 100)),
                Math.min(100, Math.round((right.sugar / 50) * 100)),
                Math.min(100, Math.round((right.saturated_fat / 20) * 100)),
                Math.min(100, Math.round((right.sodium / 1000) * 100)),
                Math.min(100, Math.round((right.protein / 25) * 100)),
                Math.min(100, Math.round((right.fiber / 18) * 100))
              ],
              backgroundColor: 'rgba(16, 185, 129, 0.2)',
              borderColor: 'rgb(16, 185, 129)',
              borderWidth: 2
            }
          ]
        }
      : null

  const metrics: Array<{
    label: string
    a: number
    b: number
    unit: string
    higherIsBetter: boolean
  }> =
    left && right
      ? [
          {
            label: 'Calories',
            a: scaleNutrient(left.calories, left.standard_serving_grams, perServing),
            b: scaleNutrient(right.calories, right.standard_serving_grams, perServing),
            unit: 'kcal',
            higherIsBetter: false
          },
          {
            label: 'Protein',
            a: scaleNutrient(left.protein, left.standard_serving_grams, perServing),
            b: scaleNutrient(right.protein, right.standard_serving_grams, perServing),
            unit: 'g',
            higherIsBetter: true
          },
          {
            label: 'Fiber',
            a: scaleNutrient(left.fiber, left.standard_serving_grams, perServing),
            b: scaleNutrient(right.fiber, right.standard_serving_grams, perServing),
            unit: 'g',
            higherIsBetter: true
          },
          {
            label: 'Sugar',
            a: scaleNutrient(left.sugar, left.standard_serving_grams, perServing),
            b: scaleNutrient(right.sugar, right.standard_serving_grams, perServing),
            unit: 'g',
            higherIsBetter: false
          },
          {
            label: 'Saturated Fat',
            a: scaleNutrient(left.saturated_fat, left.standard_serving_grams, perServing),
            b: scaleNutrient(right.saturated_fat, right.standard_serving_grams, perServing),
            unit: 'g',
            higherIsBetter: false
          },
          {
            label: 'Sodium',
            a: scaleNutrient(left.sodium, left.standard_serving_grams, perServing),
            b: scaleNutrient(right.sodium, right.standard_serving_grams, perServing),
            unit: 'mg',
            higherIsBetter: false
          }
        ]
      : []

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
            Side-by-Side
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-zinc-900 sm:text-4xl dark:text-zinc-100">
            Compare snacks
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Green means healthier; red means worse. Radar chart shows normalized nutrient balance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPerServing(p => !p)}
          className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        >
          Showing: {perServing ? 'Per Standard Serving' : 'Per 100g / 100ml'}
        </button>
      </div>

      <div className="grid items-end gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-[1fr_auto_1fr] dark:border-zinc-800 dark:bg-zinc-900">
        <label className="flex flex-col gap-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-300">
          Original snack
          <select
            value={leftId}
            onChange={e => setLeftId(e.target.value)}
            className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="">Choose original snack</option>
            {snacks.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} (Grade {s.grade})
              </option>
            ))}
          </select>
        </label>

        <ArrowLeftRight className="mx-auto mb-2.5 h-5 w-5 text-violet-600" />

        <label className="flex flex-col gap-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-300">
          Alternative snack
          <select
            value={rightId}
            onChange={e => setRightId(e.target.value)}
            className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="">Choose alternative snack</option>
            {snacks.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} (Grade {s.grade})
              </option>
            ))}
          </select>
        </label>
      </div>

      {isSameSnack && (
        <div role="alert" className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          You selected the same snack twice. Please choose two different snacks to compare.
        </div>
      )}

      {!leftId || !rightId ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <ArrowLeftRight className="mx-auto h-8 w-8 text-violet-600" />
          <h2 className="mt-3 text-lg font-bold text-zinc-900 dark:text-zinc-100">Choose two snacks</h2>
          <p className="mt-1 text-sm text-zinc-500">Pick an original snack and an alternative above.</p>
        </div>
      ) : isSameSnack ? null : isLoading ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
          Calculating comparison...
        </div>
      ) : left && right && radarData ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: 'Original', item: left },
              { label: 'Alternative', item: right }
            ].map(({ label, item }) => (
              <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                  <FoodImage name={item.name} alt={item.name} fallbackSrc={item.image_url} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">{label}</span>
                  <h2 className="truncate text-lg font-extrabold text-zinc-900 dark:text-zinc-100">{item.name}</h2>
                  <div className="mt-1">
                    <GradeBadge grade={item.grade} trafficLight={item.trafficLight} size="sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="mb-4 text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                Nutrient Balance Radar
              </h2>
              <div className="h-72">
                <Radar
                  data={radarData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      r: {
                        min: 0,
                        max: 100,
                        ticks: { display: false }
                      }
                    },
                    plugins: {
                      legend: { position: 'bottom' }
                    }
                  }}
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="mb-4 text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                Nutrition Comparison Table
              </h2>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-xs text-zinc-500 uppercase dark:border-zinc-800">
                    <th className="py-2">Metric</th>
                    <th className="py-2">{left.name}</th>
                    <th className="py-2">{right.name}</th>
                    <th className="py-2">Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.map(row => {
                    const diff = Math.round((row.b - row.a) * 10) / 10
                    const isBetter = row.higherIsBetter ? diff > 0 : diff < 0
                    const isWorse = row.higherIsBetter ? diff < 0 : diff > 0
                    const colorClass = isBetter
                      ? 'font-bold text-emerald-700 dark:text-emerald-400'
                      : isWorse
                        ? 'font-bold text-rose-700 dark:text-rose-400'
                        : 'text-zinc-600 dark:text-zinc-400'

                    return (
                      <tr key={row.label} className="border-b border-stone-100 dark:border-zinc-800/70">
                        <td className="py-2.5 font-medium text-zinc-800 dark:text-zinc-200">{row.label}</td>
                        <td className="py-2.5 text-zinc-600 dark:text-zinc-400">
                          {row.a} {row.unit}
                        </td>
                        <td className={`py-2.5 ${colorClass}`}>
                          {row.b} {row.unit}
                        </td>
                        <td className={`py-2.5 ${colorClass}`}>
                          {diff > 0 ? `+${diff}` : diff} {row.unit}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-violet-100/70 p-5 text-sm font-semibold text-zinc-900 dark:bg-violet-950/40 dark:text-zinc-100">
            <Leaf className="h-5 w-5 shrink-0 text-violet-700 dark:text-violet-400" />
            <span>{comparison?.summary}</span>
          </div>
        </>
      ) : null}
    </main>
  )
}
