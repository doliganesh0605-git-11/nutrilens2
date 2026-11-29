import { motion } from 'framer-motion'
import type { NutriGrade, TrafficLight } from '../types'

const GRADE_STYLES: Record<NutriGrade, { bg: string; label: string }> = {
  A: { bg: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/70 dark:text-emerald-100 dark:border-emerald-700', label: 'Green · Best' },
  B: { bg: 'bg-lime-100 text-lime-900 border-lime-300 dark:bg-lime-900/70 dark:text-lime-100 dark:border-lime-700', label: 'Green · Good' },
  C: { bg: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/70 dark:text-amber-100 dark:border-amber-700', label: 'Amber · Moderate' },
  D: { bg: 'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-900/70 dark:text-orange-100 dark:border-orange-700', label: 'Amber · Limit' },
  E: { bg: 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-900/70 dark:text-rose-100 dark:border-rose-700', label: 'Red · Poor' }
}

const TRAFFIC_DOT: Record<TrafficLight, string> = {
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-rose-500'
}

export function GradeBadge({
  grade,
  trafficLight,
  showLabel = false,
  size = 'md'
}: {
  grade: NutriGrade | string
  trafficLight?: TrafficLight
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
}) {
  const safeGrade = (['A', 'B', 'C', 'D', 'E'].includes(grade) ? grade : 'C') as NutriGrade
  const style = GRADE_STYLES[safeGrade]
  const sizeClass =
    size === 'lg'
      ? 'h-12 px-4 text-lg'
      : size === 'sm'
        ? 'h-7 px-2 text-xs'
        : 'h-9 px-3 text-sm'

  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
      aria-label={`Nutri-Score Grade ${safeGrade} (${style.label})`}
      className={`inline-flex items-center gap-1.5 rounded-full border font-extrabold shadow-sm ${style.bg} ${sizeClass}`}
    >
      {trafficLight && (
        <span className={`h-2 w-2 rounded-full ${TRAFFIC_DOT[trafficLight]}`} aria-hidden="true" />
      )}
      <span>Grade {safeGrade}</span>
      {showLabel && <span className="font-medium opacity-80">· {style.label}</span>}
    </motion.span>
  )
}
