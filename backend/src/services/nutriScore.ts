import type {
  NutriGrade,
  NutriScoreBreakdownItem,
  NutriScoreResult,
  NutritionProfile,
  TrafficLight
} from '../../../shared/types'
import {
  KCAL_TO_KJ,
  NUTRI_SCORE_BEVERAGE_GRADE_MAP,
  NUTRI_SCORE_GRADE_MAP,
  NUTRI_SCORE_THRESHOLDS
} from '../config/constants'

function countThresholdPoints(value: number, thresholds: readonly number[]): number {
  let points = 0
  for (const threshold of thresholds) {
    if (value > threshold) points += 1
    else break
  }
  return points
}

function getFruitVegPoints(pct: number, isBeverage: boolean): number {
  const table = isBeverage
    ? NUTRI_SCORE_THRESHOLDS.FRUIT_VEG_BEV_POINTS
    : NUTRI_SCORE_THRESHOLDS.FRUIT_VEG_FOOD_POINTS
  for (const entry of table) {
    if (pct >= entry.minPct) return entry.points
  }
  return 0
}

function mapScoreToGrade(
  score: number,
  profile: NutritionProfile
): { grade: NutriGrade; trafficLight: TrafficLight } {
  if (profile.is_beverage) {
    // Plain or lightly infused unsweetened water qualifies for Grade A
    if (profile.calories <= 5 && profile.sugar <= 0.5 && profile.sodium <= 20) {
      return { grade: 'A', trafficLight: 'green' }
    }
    for (const row of NUTRI_SCORE_BEVERAGE_GRADE_MAP) {
      if (score <= row.maxScore) return { grade: row.grade, trafficLight: row.trafficLight }
    }
    return { grade: 'E', trafficLight: 'red' }
  }

  for (const row of NUTRI_SCORE_GRADE_MAP) {
    if (score <= row.maxScore) return { grade: row.grade, trafficLight: row.trafficLight }
  }
  return { grade: 'E', trafficLight: 'red' }
}

/**
 * Calculates the FSANZ / British-French Nutri-Score for a plain NutritionProfile (per 100g/100ml).
 *
 * Negative points (N, 0-40) come from energy (kJ), sugars (g), saturated fat (g), and sodium (mg).
 * Positive points (P, 0-15 for food, 0-20 for beverages) come from fiber (g), protein (g), and fruit/veg %.
 * Per FSANZ/Nutri-Score rules, if N >= 11 and fruit/veg points < 5 (food), protein points are excluded.
 *
 * @param rawProfile - Nutrition values per 100g or 100ml
 * @returns Full NutriScoreResult including score, grade (A-E), traffic light, reasons, and breakdown
 */
export function calculateNutriScore(rawProfile: NutritionProfile): NutriScoreResult {
  const calories = Math.max(0, Number(rawProfile.calories) || 0)
  const sugar = Math.max(0, Number(rawProfile.sugar) || 0)
  const saturatedFat = Math.max(0, Number(rawProfile.saturated_fat) || 0)
  const sodium = Math.max(0, Number(rawProfile.sodium) || 0)
  const fiber = Math.max(0, Number(rawProfile.fiber) || 0)
  const protein = Math.max(0, Number(rawProfile.protein) || 0)
  const fruitVegPct = Math.min(100, Math.max(0, Number(rawProfile.fruit_veg_pct) || 0))
  const isBeverage = Boolean(rawProfile.is_beverage)

  const energyKj = Math.round(calories * KCAL_TO_KJ)
  const energyPoints = countThresholdPoints(
    energyKj,
    isBeverage ? NUTRI_SCORE_THRESHOLDS.ENERGY_KJ_BEVERAGE : NUTRI_SCORE_THRESHOLDS.ENERGY_KJ_FOOD
  )
  const sugarPoints = countThresholdPoints(
    sugar,
    isBeverage ? NUTRI_SCORE_THRESHOLDS.SUGAR_G_BEVERAGE : NUTRI_SCORE_THRESHOLDS.SUGAR_G_FOOD
  )
  const satFatPoints = countThresholdPoints(saturatedFat, NUTRI_SCORE_THRESHOLDS.SAT_FAT_G)
  const sodiumPoints = countThresholdPoints(sodium, NUTRI_SCORE_THRESHOLDS.SODIUM_MG)

  const negativePoints = energyPoints + sugarPoints + satFatPoints + sodiumPoints

  const fiberPoints = countThresholdPoints(fiber, NUTRI_SCORE_THRESHOLDS.FIBER_G)
  const rawProteinPoints = countThresholdPoints(protein, NUTRI_SCORE_THRESHOLDS.PROTEIN_G)
  const fruitVegPoints = getFruitVegPoints(fruitVegPct, isBeverage)

  const proteinCapped = negativePoints >= 11 && fruitVegPoints < (isBeverage ? 10 : 5)
  const proteinPoints = proteinCapped ? 0 : rawProteinPoints

  const positivePoints = fiberPoints + proteinPoints + fruitVegPoints
  const score = negativePoints - positivePoints

  const { grade, trafficLight } = mapScoreToGrade(score, {
    ...rawProfile,
    calories,
    sugar,
    sodium,
    is_beverage: isBeverage
  })

  const breakdown: NutriScoreBreakdownItem[] = [
    {
      label: 'Energy',
      value: energyKj,
      unit: 'kJ',
      points: energyPoints,
      maxPoints: 10,
      type: 'negative',
      note: `${calories} kcal (${energyKj} kJ per 100${isBeverage ? 'ml' : 'g'})`
    },
    {
      label: 'Sugars',
      value: sugar,
      unit: 'g',
      points: sugarPoints,
      maxPoints: 10,
      type: 'negative',
      note: sugarPoints >= 5 ? 'High sugar density' : 'Low to moderate sugar'
    },
    {
      label: 'Saturated Fat',
      value: saturatedFat,
      unit: 'g',
      points: satFatPoints,
      maxPoints: 10,
      type: 'negative',
      note: satFatPoints >= 5 ? 'High saturated fat' : 'Low to moderate saturated fat'
    },
    {
      label: 'Sodium',
      value: sodium,
      unit: 'mg',
      points: sodiumPoints,
      maxPoints: 10,
      type: 'negative',
      note: sodiumPoints >= 5 ? 'High sodium content' : 'Controlled sodium'
    },
    {
      label: 'Dietary Fiber',
      value: fiber,
      unit: 'g',
      points: fiberPoints,
      maxPoints: 5,
      type: 'positive',
      note: fiberPoints >= 3 ? 'Good fiber bonus' : 'Limited fiber'
    },
    {
      label: 'Protein',
      value: protein,
      unit: 'g',
      points: proteinPoints,
      maxPoints: 5,
      type: 'positive',
      note: proteinCapped
        ? `Capped at 0 (N-points ${negativePoints} >= 11 without high fruit/veg)`
        : proteinPoints >= 3
          ? 'Strong protein bonus'
          : 'Modest protein'
    },
    {
      label: 'Fruit / Veg / Legumes',
      value: fruitVegPct,
      unit: '%',
      points: fruitVegPoints,
      maxPoints: isBeverage ? 10 : 5,
      type: 'positive',
      note: fruitVegPoints > 0 ? 'Whole plant ingredient bonus' : 'Below 40% threshold'
    }
  ]

  const reasons: string[] = [
    energyPoints >= 5 ? 'High calorie density' : 'Moderate or low calorie density',
    sugarPoints >= 5 ? 'High sugar content' : 'Low to moderate sugar',
    satFatPoints >= 5 ? 'High saturated fat' : 'Low to moderate saturated fat',
    sodiumPoints >= 5 ? 'High sodium content' : 'Controlled sodium',
    fiberPoints >= 3 ? 'Good dietary fiber' : 'Low dietary fiber',
    proteinCapped
      ? 'Protein bonus withheld due to high negative nutrient score'
      : proteinPoints >= 3
        ? 'Helpful protein content'
        : 'Low protein content'
  ]

  return {
    score,
    negativePoints,
    positivePoints,
    grade,
    trafficLight,
    reasons,
    breakdown
  }
}
