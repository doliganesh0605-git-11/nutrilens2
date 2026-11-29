import { Leaf, Menu, Moon, Sun, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { useTheme } from './hooks/useTheme'
import { BarcodeScan } from './pages/BarcodeScan'
import { Challenge } from './pages/Challenge'
import { Compare } from './pages/Compare'
import { Dashboard } from './pages/Dashboard'
import { Explore } from './pages/Explore'
import { Hacks } from './pages/Hacks'
import { Landing } from './pages/Landing'
import { NotFound } from './pages/NotFound'
import { SnackDetail } from './pages/SnackDetail'
import { Swaps } from './pages/Swaps'

function Navbar() {
  const [open, setOpen] = useState(false)
  const { dark, toggleTheme } = useTheme()

  const links = [
    ['/', 'Home'],
    ['/snacks', 'Explore'],
    ['/swaps', 'Swaps'],
    ['/compare', 'Compare'],
    ['/barcode', 'Barcode'],
    ['/challenge', 'Challenge'],
    ['/hacks', 'Hacks'],
    ['/dashboard', 'Dashboard']
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#f8f6f1]/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-zinc-900 dark:text-zinc-100">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-700 text-white">
            <Leaf className="h-4 w-4" />
          </span>
          <span className="text-lg tracking-tight">NutriLens</span>
        </Link>

        <div className="hidden items-center gap-5 md:flex">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `text-sm font-semibold transition ${
                  isActive
                    ? 'text-violet-700 dark:text-violet-400'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-xl border border-stone-200 bg-white p-2 text-zinc-700 hover:bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setOpen(o => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            className="rounded-xl border border-stone-200 bg-white p-2 text-zinc-700 md:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 md:hidden dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-col gap-2">
            {links.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-semibold ${
                    isActive
                      ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300'
                      : 'text-zinc-700 dark:text-zinc-300'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="mx-auto mt-16 flex max-w-6xl flex-col items-start justify-between gap-3 border-t border-stone-200 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center dark:border-zinc-800 dark:text-zinc-400">
      <div className="flex items-center gap-2 font-bold text-zinc-800 dark:text-zinc-200">
        <Leaf className="h-4 w-4 text-violet-700 dark:text-violet-400" /> NutriLens: SnackSwap Showdown
      </div>
      <p>Informational FSANZ Nutri-Score &amp; swap estimates. Not medical advice.</p>
      <Link to="/hacks" className="font-bold text-violet-700 hover:underline dark:text-violet-400">
        Hostel snack hacks
      </Link>
    </footer>
  )
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/snacks" element={<Explore />} />
        <Route path="/snacks/:id" element={<SnackDetail />} />
        <Route path="/swaps" element={<Swaps />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/barcode" element={<BarcodeScan />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/challenge" element={<Challenge />} />
        <Route path="/hacks" element={<Hacks />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  )
}
