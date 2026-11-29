import { ArrowLeftRight, ArrowRight, Barcode, HeartPulse, Search, Sparkles, Trophy } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FoodImage from '../FoodImage'
import { GradeBadge } from '../components/GradeBadge'
import { CardGridSkeleton } from '../components/Skeletons'
import { SnackCard } from '../components/SnackCard'
import { useSnacks } from '../hooks/useSnacks'

export function Landing() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const { data: allSnacks, isLoading, isError, refetch } = useSnacks({ page: 1, limit: 12, sort: 'name' })
  const { data: healthySnacks } = useSnacks({ page: 1, limit: 3, grade: 'A', sort: 'protein' })

  const snacks = allSnacks?.data ?? []
  const featured = snacks.slice(0, 3)
  const healthy = healthySnacks?.data ?? []

  const submit = (event: FormEvent) => {
    event.preventDefault()
    navigate(`/snacks${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-10">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold tracking-wider text-violet-800 uppercase dark:bg-violet-950 dark:text-violet-300">
            <Sparkles className="h-3.5 w-3.5" /> NutriLens: SnackSwap Showdown
          </span>
          <h1 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-zinc-900 sm:text-6xl dark:text-zinc-50">
            Snack smarter. <span className="text-violet-700 dark:text-violet-400">Swap better.</span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Compare Indian &amp; international snacks with official FSANZ Nutri-Scores, Euclidean swap matching, and real-time savings tracking.
          </p>

          <form onSubmit={submit} className="mt-6 flex items-center gap-2 rounded-2xl border border-stone-200 bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-violet-500 dark:border-zinc-800 dark:bg-zinc-900">
            <Search className="ml-2 h-5 w-5 text-zinc-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search Samosa, Potato Chips, Cola..."
              aria-label="Search snacks"
              className="w-full bg-transparent px-2 py-2 text-sm outline-none dark:text-zinc-100"
            />
            <button
              type="submit"
              aria-label="Search snacks"
              className="rounded-xl bg-violet-700 p-2.5 text-white transition hover:bg-violet-800"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/snacks" className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800">
              Explore 40 snacks
            </Link>
            <Link to="/swaps" className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-zinc-800 transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
              Find a swap
            </Link>
            <Link to="/barcode" className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-bold text-zinc-800 transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
              <Barcode className="h-4 w-4" /> Scan barcode
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
          <div className="aspect-[5/6]">
            <FoodImage
              name="Greek Yogurt & Fruit"
              alt="Greek Yogurt & Fruit"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between rounded-2xl bg-white/95 p-3.5 shadow-md backdrop-blur dark:bg-zinc-900/95">
            <div>
              <span className="text-[10px] font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
                Top Rated Pick
              </span>
              <p className="font-bold text-zinc-900 dark:text-zinc-100">Greek Yogurt &amp; Fruit</p>
            </div>
            <GradeBadge grade="A" trafficLight="green" size="sm" />
          </div>
        </div>
      </section>

      <section aria-label="NutriLens at a glance" className="grid grid-cols-2 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white shadow-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="p-6">
          <strong className="block text-2xl font-extrabold text-violet-700 dark:text-violet-400">
            {isError ? '40' : allSnacks?.total ?? '40'}
          </strong>
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Indian &amp; global snacks</span>
        </div>
        <div className="p-6">
          <strong className="block text-2xl font-extrabold text-violet-700 dark:text-violet-400">A–E</strong>
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">FSANZ Nutri-Score</span>
        </div>
        <div className="p-6">
          <strong className="block text-2xl font-extrabold text-violet-700 dark:text-violet-400">Euclidean</strong>
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Texture + nutrient swaps</span>
        </div>
        <div className="p-6">
          <strong className="block text-2xl font-extrabold text-violet-700 dark:text-violet-400">7 Days</strong>
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Challenge &amp; streaks</span>
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
              Snack library
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-zinc-900 sm:text-3xl dark:text-zinc-100">
              Explore everyday snacks
            </h2>
          </div>
          <Link to="/snacks" className="inline-flex items-center gap-1 text-sm font-bold text-violet-700 hover:underline dark:text-violet-400">
            Browse all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isError ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100">Could not load snacks</h3>
            <p className="mt-1 text-sm text-zinc-500">Check your connection and retry.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-xl bg-violet-700 px-4 py-2 text-sm font-bold text-white"
            >
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <CardGridSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map(snack => (
              <SnackCard key={snack.id} snack={snack} />
            ))}
          </div>
        )}
      </section>

      <section className="grid items-center gap-8 rounded-3xl bg-violet-100/70 p-8 md:grid-cols-2 dark:bg-violet-950/30">
        <div>
          <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
            Grade A Picks
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-zinc-900 dark:text-zinc-100">
            Little swaps. Big nutrition wins.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            See calories saved, protein gained, and saturated fat cut with interactive Radar comparisons.
          </p>
          <Link to="/compare" className="mt-5 inline-block rounded-xl bg-zinc-900 px-5 py-3 text-sm font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
            Compare snacks
          </Link>
        </div>

        <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm dark:bg-zinc-900">
          {healthy.map((snack, i) => (
            <Link
              key={snack.id}
              to={`/snacks/${snack.id}`}
              className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-stone-50 dark:hover:bg-zinc-800"
            >
              <span className="w-6 text-xs font-bold text-zinc-400">0{i + 1}</span>
              <div className="h-12 w-12 overflow-hidden rounded-xl bg-stone-100">
                <FoodImage name={snack.name} alt={snack.name} fallbackSrc={snack.image_url} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-zinc-900 dark:text-zinc-100">{snack.name}</p>
                <p className="text-xs text-zinc-500">{snack.calories} kcal · {snack.protein}g protein</p>
              </div>
              <GradeBadge grade={snack.grade} size="sm" />
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        {[
          { num: '01', icon: Search, title: 'Find & Grade', desc: 'Search 40 snacks or scan a barcode for instant FSANZ Nutri-Score.' },
          { num: '02', icon: ArrowLeftRight, title: 'Compare & Swap', desc: 'Use Radar charts and Euclidean swap matching by texture & flavor.' },
          { num: '03', icon: HeartPulse, title: 'Log & Track', desc: 'Record swaps to track cumulative calories, sugar, and sodium saved.' }
        ].map(step => (
          <div key={step.num} className="relative rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <span className="absolute top-4 right-5 text-2xl font-extrabold text-stone-200 dark:text-zinc-800">{step.num}</span>
            <step.icon className="h-7 w-7 text-violet-700 dark:text-violet-400" />
            <h3 className="mt-4 text-lg font-extrabold text-zinc-900 dark:text-zinc-100">{step.title}</h3>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{step.desc}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-violet-700 p-8 text-white sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-violet-200 uppercase">
            <Trophy className="h-4 w-4" /> Weekly Challenge
          </span>
          <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Seven days. Seven mindful swaps.</h2>
        </div>
        <Link to="/challenge" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-zinc-900 transition hover:bg-violet-50">
          Start challenge <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  )
}
