import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CardGridSkeleton } from '../components/Skeletons'
import { SnackCard } from '../components/SnackCard'
import { useDebounce } from '../hooks/useDebounce'
import { useSnacks } from '../hooks/useSnacks'
import type { NutriGrade, SnackCategory } from '../types'

const CATEGORIES: Array<'All Snacks' | SnackCategory> = [
  'All Snacks',
  'Packaged Snacks',
  'Street Food',
  'Beverages',
  'Sweet Snacks',
  'Healthy Snacks'
]

const GRADES: Array<'' | NutriGrade> = ['', 'A', 'B', 'C', 'D', 'E']

export function Explore() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [category, setCategory] = useState<'All Snacks' | SnackCategory>('All Snacks')
  const [grade, setGrade] = useState<'' | NutriGrade>('')
  const [sort, setSort] = useState<'name' | 'calories' | 'protein' | 'health'>('name')
  const [page, setPage] = useState(1)
  const [perServing, setPerServing] = useState(false)

  const debouncedQuery = useDebounce(query, 250)

  useEffect(() => {
    setPage(1)
  }, [debouncedQuery, category, grade, sort])

  const { data, isLoading, isError, refetch } = useSnacks({
    page,
    limit: 12,
    q: debouncedQuery || undefined,
    category,
    grade: grade || undefined,
    sort
  })

  const snacks = data?.data ?? []
  const totalPages = data?.totalPages ?? 1
  const total = data?.total ?? 0

  const applySuggestion = (term: string) => {
    setQuery(term)
    setCategory('All Snacks')
    setGrade('')
    setParams({ q: term })
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
            Snack Library
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-zinc-900 sm:text-4xl dark:text-zinc-100">
            Explore snacks
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Search 40 Indian &amp; international snacks with instant Nutri-Score grades.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900" role="group" aria-label="Serving unit toggle">
            <button
              type="button"
              onClick={() => setPerServing(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                !perServing
                  ? 'bg-violet-700 text-white'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              Per 100g / 100ml
            </button>
            <button
              type="button"
              onClick={() => setPerServing(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                perServing
                  ? 'bg-violet-700 text-white'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              Per Standard Serving
            </button>
          </div>

          <div className="flex h-11 w-full items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 sm:w-72 dark:border-zinc-800 dark:bg-zinc-900">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              maxLength={100}
              placeholder="Search Samosa, Chips, Cola..."
              aria-label="Search snacks"
              className="w-full bg-transparent text-sm outline-none dark:text-zinc-100"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Category filter">
          {CATEGORIES.map(chip => (
            <button
              key={chip}
              type="button"
              onClick={() => setCategory(chip)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                category === chip
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by grade"
            value={grade}
            onChange={e => setGrade(e.target.value as '' | NutriGrade)}
            className="h-10 rounded-xl border border-stone-200 bg-white px-3 text-xs font-semibold dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {GRADES.map(g => (
              <option key={g || 'all'} value={g}>
                {g ? `Grade ${g}` : 'All Grades'}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort snacks"
            value={sort}
            onChange={e => setSort(e.target.value as 'name' | 'calories' | 'protein' | 'health')}
            className="h-10 rounded-xl border border-stone-200 bg-white px-3 text-xs font-semibold dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value="name">Alphabetical</option>
            <option value="calories">Lowest calories</option>
            <option value="protein">Highest protein</option>
            <option value="health">Best Nutri-Score</option>
          </select>
        </div>
      </div>

      <div className="mt-6">
        {isError ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Snack profiles couldn&apos;t load
            </h3>
            <p className="mt-1 text-sm text-zinc-500">Check your connection and try again.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white"
            >
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <CardGridSkeleton count={6} />
        ) : snacks.length > 0 ? (
          <>
            <p className="mb-4 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Showing {snacks.length} of {total} snacks
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {snacks.map(snack => (
                <SnackCard key={snack.id} snack={snack} perServing={perServing} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </button>
                <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <Search className="mx-auto h-8 w-8 text-violet-600" />
            <h3 className="mt-3 text-lg font-bold text-zinc-900 dark:text-zinc-100">No snacks found</h3>
            <p className="mt-1 text-sm text-zinc-500">
              Try Samosa, Potato Chips, Cola, or Roasted Salted Makhana.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {['Samosa', 'Potato Chips', 'Cola', 'Roasted Salted Makhana'].map(term => (
                <button
                  key={term}
                  type="button"
                  onClick={() => applySuggestion(term)}
                  className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-800 hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-300"
                >
                  Try {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
