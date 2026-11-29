import { motion } from 'framer-motion'

const CUBE_GRAMS = 4

export function SugarCubeVisualizer({
  sugarGrams,
  label
}: {
  sugarGrams: number
  label: string
}) {
  const safeSugar = Math.max(0, Number(sugarGrams) || 0)
  const exactCubes = Math.round((safeSugar / CUBE_GRAMS) * 10) / 10
  const fullCubes = Math.floor(safeSugar / CUBE_GRAMS)
  const remainder = (safeSugar % CUBE_GRAMS) / CUBE_GRAMS
  const displayCubes = Math.min(fullCubes + (remainder >= 0.25 ? 1 : 0), 20)

  return (
    <section
      aria-label="Sugar Cube Visualizer"
      className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900/50 dark:bg-amber-950/30"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold tracking-wider text-amber-800 uppercase dark:text-amber-300">
            Sugar Cube Visualizer (1 cube = 4g sugar)
          </span>
          <h3 className="mt-0.5 text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
            {safeSugar}g sugar = {exactCubes} sugar cube{exactCubes === 1 ? '' : 's'}
          </h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">Shown for {label}</p>
        </div>
      </div>

      {displayCubes === 0 ? (
        <p className="mt-3 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
          Zero sugar cubes! Naturally clean choice.
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2" role="img" aria-label={`${exactCubes} sugar cubes`}>
          {Array.from({ length: displayCubes }).map((_, i) => {
            const isPartial = i === fullCubes && remainder >= 0.25 && remainder < 1
            return (
              <motion.div
                key={i}
                initial={{ scale: 0, rotate: -15, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: isPartial ? 0.6 : 1 }}
                transition={{ delay: i * 0.04, type: 'spring', stiffness: 320, damping: 20 }}
                title={isPartial ? `~${Math.round(remainder * 4)}g sugar` : '4g sugar cube'}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-300 bg-white text-[10px] font-bold text-amber-900 shadow-sm dark:border-amber-700 dark:bg-zinc-800 dark:text-amber-200"
              >
                {isPartial ? '½' : '4g'}
              </motion.div>
            )
          })}
        </div>
      )}
    </section>
  )
}
