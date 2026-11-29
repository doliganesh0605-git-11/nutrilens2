import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="rounded-3xl border border-stone-200 bg-white p-10 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
          404 · Page Not Found
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-zinc-900 dark:text-zinc-100">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Head back to the snack library to explore nutrition grades and healthier swaps.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-800"
        >
          Go Home
        </Link>
      </div>
    </main>
  )
}
