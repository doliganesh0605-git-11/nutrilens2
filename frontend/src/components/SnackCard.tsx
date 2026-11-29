import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import FoodImage from '../FoodImage'
import type { SnackWithGrade } from '../types'
import { GradeBadge } from './GradeBadge'

export function scaleNutrient(valuePer100: number, servingGrams: number, perServing: boolean): number {
  const factor = perServing ? servingGrams / 100 : 1
  return Math.round(valuePer100 * factor * 10) / 10
}

export function SnackCard({
  snack,
  perServing = false
}: {
  snack: SnackWithGrade
  perServing?: boolean
}) {
  const calories = scaleNutrient(snack.calories, snack.standard_serving_grams, perServing)
  const protein = scaleNutrient(snack.protein, snack.standard_serving_grams, perServing)
  const sugar = scaleNutrient(snack.sugar, snack.standard_serving_grams, perServing)

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <Link to={`/snacks/${snack.id}`} className="relative block h-48 overflow-hidden bg-stone-100 dark:bg-zinc-800">
        <FoodImage
          name={snack.name}
          alt={snack.name}
          fallbackSrc={snack.image_url}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 right-3">
          <GradeBadge grade={snack.grade} trafficLight={snack.trafficLight} size="sm" />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <span className="text-[11px] font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
          {snack.category} · {perServing ? snack.standard_serving_label : snack.serving_size}
        </span>
        <h3 className="mt-1 text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
          <Link to={`/snacks/${snack.id}`} className="hover:underline">
            {snack.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{snack.description}</p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-700 dark:text-zinc-300">
          <span className="rounded-lg bg-stone-100 px-2.5 py-1 font-semibold dark:bg-zinc-800">
            {calories} kcal
          </span>
          <span className="rounded-lg bg-stone-100 px-2.5 py-1 font-semibold dark:bg-zinc-800">
            {protein}g protein
          </span>
          <span className="rounded-lg bg-stone-100 px-2.5 py-1 font-semibold dark:bg-zinc-800">
            {sugar}g sugar
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-4 text-xs font-bold dark:border-zinc-800">
          <Link to={`/snacks/${snack.id}`} className="inline-flex items-center gap-1 text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white">
            View details <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link to={`/swaps?snack=${snack.id}`} className="text-violet-700 hover:underline dark:text-violet-400">
            Find swap
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
