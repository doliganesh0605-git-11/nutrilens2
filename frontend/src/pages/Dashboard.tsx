import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from 'chart.js'
import { ArrowLeftRight, Leaf, Trash2, Trophy, WifiOff } from 'lucide-react'
import { Line } from 'react-chartjs-2'
import { Link } from 'react-router-dom'
import FoodImage from '../FoodImage'
import { CountUp } from '../components/CountUp'
import { useToast } from '../components/Toast'
import { useSwapLog } from '../hooks/useSwapLog'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

export function Dashboard() {
  const { logs, stats, isOffline, isLoading, deleteSwap } = useSwapLog()
  const { showToast } = useToast()

  const handleDelete = async (id: number) => {
    try {
      await deleteSwap(id)
      showToast('Swap log removed.', 'info')
    } catch {
      showToast('Could not delete swap log.', 'error')
    }
  }

  // Cumulative calories saved over time (chronological)
  const chronological = [...stats.activity].reverse()
  let runningTotal = 0
  const cumulativeSeries = chronological.map(row => {
    runningTotal += row.original_calories - row.alternative_calories
    return Math.round(runningTotal)
  })

  const chartData = {
    labels: chronological.map((row, idx) => {
      const dateStr = new Date(row.created_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
      })
      return `#${idx + 1} (${dateStr})`
    }),
    datasets: [
      {
        label: 'Cumulative Calories Saved (kcal)',
        data: cumulativeSeries,
        borderColor: '#6d28d9',
        backgroundColor: 'rgba(109, 40, 217, 0.14)',
        fill: true,
        tension: 0.3
      }
    ]
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-100/80 to-white p-7 sm:flex-row sm:items-end dark:border-zinc-800 dark:from-violet-950/40 dark:to-zinc-900">
        <div>
          <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
            Your Nutrition Snapshot
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-zinc-900 sm:text-4xl dark:text-zinc-100">
            Swap Impact Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Cumulative calories, sugar, sodium, and protein impact from your logged swaps.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/swaps" className="rounded-xl bg-violet-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-800">
            Log a swap
          </Link>
          <Link to="/snacks" className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
            Explore snacks
          </Link>
        </div>
      </section>

      {isOffline && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <WifiOff className="h-4 w-4 shrink-0" />
          Offline mode: showing swaps saved in LocalStorage.
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
          Loading dashboard...
        </div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="text-xs font-medium text-zinc-500">Logged swaps</span>
              <strong className="mt-1 block text-2xl font-extrabold text-violet-700 dark:text-violet-400">
                <CountUp value={stats.total} />
              </strong>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="text-xs font-medium text-zinc-500">Calories saved</span>
              <strong className="mt-1 block text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                <CountUp value={stats.calories} /> kcal
              </strong>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="text-xs font-medium text-zinc-500">Sugar reduced</span>
              <strong className="mt-1 block text-2xl font-extrabold text-violet-700 dark:text-violet-400">
                <CountUp value={stats.sugar} decimals={1} /> g
              </strong>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="text-xs font-medium text-zinc-500">Sodium reduced</span>
              <strong className="mt-1 block text-2xl font-extrabold text-violet-700 dark:text-violet-400">
                <CountUp value={stats.sodium} /> mg
              </strong>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="mb-4 text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                Cumulative Calories Saved Over Time
              </h2>
              {chronological.length > 0 ? (
                <div className="h-64">
                  <Line
                    data={chartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } }
                    }}
                  />
                </div>
              ) : (
                <div className="flex h-56 flex-col items-center justify-center text-center text-zinc-500">
                  <Leaf className="h-8 w-8 text-violet-600" />
                  <p className="mt-2 text-sm font-semibold">Log your first swap to see your savings curve.</p>
                  <Link to="/swaps" className="mt-2 text-xs font-bold text-violet-700 hover:underline dark:text-violet-400">
                    Find a swap →
                  </Link>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100">Recent Swaps</h2>
                <Link to="/swaps" className="text-xs font-bold text-violet-700 hover:underline dark:text-violet-400">
                  + Add swap
                </Link>
              </div>
              {logs.length > 0 ? (
                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {logs.map(log => {
                    const kcalSaved = Math.round(log.original_calories - log.alternative_calories)
                    return (
                      <div key={log.id} className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3 text-xs dark:border-zinc-800">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                            <FoodImage name={log.alternative_name} alt={log.alternative_name} className="h-full w-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-zinc-900 dark:text-zinc-100">
                              {log.original_name} → {log.alternative_name}
                            </p>
                            <span className={kcalSaved >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}>
                              {kcalSaved >= 0 ? `${kcalSaved} kcal saved` : `${Math.abs(kcalSaved)} kcal added`}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDelete(log.id)}
                          aria-label={`Delete ${log.original_name} to ${log.alternative_name} swap`}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="py-10 text-center text-sm text-zinc-500">No swaps logged yet.</p>
              )}
            </section>
          </div>

          <section className="grid gap-4 sm:grid-cols-3">
            <Link to="/compare" className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 transition hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              <ArrowLeftRight className="h-5 w-5 text-violet-700 dark:text-violet-400" />
              <div>
                <strong className="block text-sm">Compare snacks</strong>
                <span className="text-xs text-zinc-500">Radar &amp; nutrient delta</span>
              </div>
            </Link>
            <Link to="/hacks" className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 transition hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              <Leaf className="h-5 w-5 text-violet-700 dark:text-violet-400" />
              <div>
                <strong className="block text-sm">Hostel hacks</strong>
                <span className="text-xs text-zinc-500">No-cook ₹20–35 ideas</span>
              </div>
            </Link>
            <Link to="/challenge" className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 transition hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              <Trophy className="h-5 w-5 text-violet-700 dark:text-violet-400" />
              <div>
                <strong className="block text-sm">7-Day Challenge</strong>
                <span className="text-xs text-zinc-500">Streaks &amp; badges</span>
              </div>
            </Link>
          </section>
        </>
      )}
    </main>
  )
}
