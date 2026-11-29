import type { ExerciseEquivalency } from '../../../shared/types'
import { EXERCISE_MET_VALUES } from '../config/constants'

/**
 * Calculates exercise equivalency (walking, jogging, cycling minutes) for a given calorie amount
 * using standard MET formulas: kcal/min = (MET * 3.5 * weight_kg) / 200.
 *
 * @param calories - Energy in kcal (non-negative)
 * @returns ExerciseEquivalency with rounded minute estimates and human-readable summary
 */
export function calculateExerciseEquivalency(calories: number): ExerciseEquivalency {
  const safeCalories = Math.max(0, Number(calories) || 0)
  const { WEIGHT_KG, WALKING_MET, JOGGING_MET, CYCLING_MET } = EXERCISE_MET_VALUES

  const kcalPerMin = (met: number) => (met * 3.5 * WEIGHT_KG) / 200

  const walkingMinutes = Math.round(safeCalories / kcalPerMin(WALKING_MET))
  const joggingMinutes = Math.round(safeCalories / kcalPerMin(JOGGING_MET))
  const cyclingMinutes = Math.round(safeCalories / kcalPerMin(CYCLING_MET))

  return {
    calories: Math.round(safeCalories),
    walkingMinutes,
    joggingMinutes,
    cyclingMinutes,
    summary: `${Math.round(safeCalories)} kcal ≈ ${walkingMinutes} min walking, ${joggingMinutes} min jogging, or ${cyclingMinutes} min cycling`
  }
}
