import type {
  Snack,
  SnackWithGrade,
  SwapDifference,
  SwapRecommendation,
  SwapRecommendationsResponse
} from '../../../shared/types'
import { SWAP_WEIGHTS } from '../config/constants'
import { calculateNutriScore } from './nutriScore'

export interface SwapRuleRecord {
  from_snack_id: number
  to_snack_id: number
  shared_tags: string[]
  priority: number
}

function pctChange(originalVal: number, altVal: number): number | null {
  if (originalVal <= 0) return null
  return Math.round(((altVal - originalVal) / originalVal) * 100)
}

/**
 * Computes nutrient differences and percentage changes between an original snack and an alternative.
 * Positive values in protein/fiber are improvements; negative values in calories/sugar/sodium/sat_fat are improvements.
 */
export function computeSwapDifference(original: Snack, alternative: Snack): SwapDifference {
  return {
    calories: Math.round((alternative.calories - original.calories) * 10) / 10,
    protein: Math.round((alternative.protein - original.protein) * 10) / 10,
    sugar: Math.round((alternative.sugar - original.sugar) * 10) / 10,
    sodium: Math.round((alternative.sodium - original.sodium) * 10) / 10,
    saturated_fat: Math.round((alternative.saturated_fat - original.saturated_fat) * 10) / 10,
    fiber: Math.round((alternative.fiber - original.fiber) * 10) / 10,
    caloriesPct: pctChange(original.calories, alternative.calories),
    sugarPct: pctChange(original.sugar, alternative.sugar),
    sodiumPct: pctChange(original.sodium, alternative.sodium),
    saturatedFatPct: pctChange(original.saturated_fat, alternative.saturated_fat)
  }
}

/**
 * Computes weighted Euclidean nutritional distance between two snacks using normalized nutrient deltas.
 * Lower distance indicates a closer nutritional/portion match.
 */
export function computeEuclideanNutritionalDistance(a: Snack, b: Snack): number {
  const norm = {
    calories: (a.calories - b.calories) / 600,
    sugar: (a.sugar - b.sugar) / 50,
    saturated_fat: (a.saturated_fat - b.saturated_fat) / 20,
    sodium: (a.sodium - b.sodium) / 1000,
    protein: (a.protein - b.protein) / 30
  }
  const sumSq =
    SWAP_WEIGHTS.calories * norm.calories * norm.calories +
    SWAP_WEIGHTS.sugar * norm.sugar * norm.sugar +
    SWAP_WEIGHTS.saturated_fat * norm.saturated_fat * norm.saturated_fat +
    SWAP_WEIGHTS.sodium * norm.sodium * norm.sodium +
    SWAP_WEIGHTS.protein * norm.protein * norm.protein

  return Math.round(Math.sqrt(sumSq) * 1000) / 1000
}

export function attachGrade(snack: Snack): SnackWithGrade {
  const nutriScore = calculateNutriScore({
    calories: snack.calories,
    protein: snack.protein,
    carbohydrates: snack.carbohydrates,
    total_fat: snack.total_fat,
    saturated_fat: snack.saturated_fat,
    sugar: snack.sugar,
    fiber: snack.fiber,
    sodium: snack.sodium,
    fruit_veg_pct: snack.fruit_veg_pct,
    is_beverage: snack.is_beverage
  })
  return {
    ...snack,
    grade: nutriScore.grade,
    score: nutriScore.score,
    trafficLight: nutriScore.trafficLight,
    reasons: nutriScore.reasons,
    nutriScore
  }
}

function formatBenefit(diff: SwapDifference): string {
  const parts: string[] = []
  if (diff.calories < 0) parts.push(`${Math.abs(diff.calories)} kcal fewer`)
  if (diff.saturatedFatPct !== null && diff.saturatedFatPct < 0) {
    parts.push(`${Math.abs(diff.saturatedFatPct)}% less saturated fat`)
  }
  if (diff.sugar < 0) parts.push(`${Math.abs(diff.sugar)}g less sugar`)
  if (diff.protein > 0) parts.push(`+${diff.protein}g protein`)
  if (parts.length === 0) return 'Balanced alternative with better overall nutrient density'
  return parts.slice(0, 3).join(', ')
}

/**
 * Recommends 2-3 healthier snack alternatives for a target snack using:
 * 1. Explicit SwapRules (texture/flavor curated pairings)
 * 2. Shared texture_tags and flavor_tags
 * 3. Weighted Euclidean nutritional-distance ranking among strictly healthier candidates
 *
 * Never returns the target snack itself. Handles already-healthy snacks gracefully.
 */
export function recommendSwaps(
  target: Snack,
  allSnacks: Snack[],
  swapRules: SwapRuleRecord[] = [],
  limit = 3
): SwapRecommendationsResponse {
  const targetGraded = attachGrade(target)
  const isAlreadyHealthy = targetGraded.grade === 'A' || (!target.is_junk && targetGraded.grade === 'B')

  const ruleMap = new Map<number, SwapRuleRecord>()
  for (const rule of swapRules) {
    if (rule.from_snack_id === target.id) {
      ruleMap.set(rule.to_snack_id, rule)
    }
  }

  const targetTags = new Set([...target.texture_tags, ...target.flavor_tags])

  const candidates = allSnacks
    .filter(candidate => candidate.id !== target.id)
    .map(candidate => attachGrade(candidate))
    .filter(candidate => {
      if (target.is_beverage !== candidate.is_beverage) return false
      // Must be strictly healthier (lower Nutri-Score is better) or explicitly ruled
      return candidate.score < targetGraded.score || ruleMap.has(candidate.id)
    })

  const scored = candidates.map(candidate => {
    const distanceScore = computeEuclideanNutritionalDistance(target, candidate)
    const candidateTags = [...candidate.texture_tags, ...candidate.flavor_tags]
    const rule = ruleMap.get(candidate.id)
    const sharedTags = Array.from(
      new Set([
        ...(rule?.shared_tags ?? []),
        ...candidateTags.filter(tag => targetTags.has(tag))
      ])
    )
    const differences = computeSwapDifference(target, candidate)

    // Combined rank: explicit rule priority + tag overlap + nutritional improvement - distance penalty
    const ruleBoost = rule ? (10 - Math.min(rule.priority, 9)) * 2 : 0
    const tagBoost = sharedTags.length * 1.5
    const healthImprovement = Math.max(0, targetGraded.score - candidate.score) * 0.4
    const rankScore = ruleBoost + tagBoost + healthImprovement - distanceScore

    const whySwap =
      sharedTags.length > 0
        ? `Matches ${sharedTags.join(', ')} profile with distance ${distanceScore.toFixed(2)} and Nutri-Score ${candidate.grade} (vs ${targetGraded.grade})`
        : `Nutritional distance ${distanceScore.toFixed(2)} with Nutri-Score ${candidate.grade} (vs ${targetGraded.grade})`

    return {
      ...candidate,
      distanceScore,
      sharedTags,
      whySwap,
      benefit: formatBenefit(differences),
      differences,
      _rank: rankScore
    }
  })

  scored.sort((a, b) => b._rank - a._rank)

  const recommendations: SwapRecommendation[] = scored
    .slice(0, Math.max(2, Math.min(3, limit)))
    .map(({ _rank: _unused, ...rest }) => rest)

  const message = isAlreadyHealthy
    ? `${target.name} is already a great choice (Grade ${targetGraded.grade}). Here are even lighter or higher-protein options:`
    : recommendations.length > 0
      ? `Found ${recommendations.length} healthier ${target.is_beverage ? 'beverage' : 'snack'} swaps for ${target.name}.`
      : `No closer healthier swaps found for ${target.name}.`

  return {
    original: targetGraded,
    isAlreadyHealthy,
    message,
    recommendations
  }
}
