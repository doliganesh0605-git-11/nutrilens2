import { describe, expect, it } from 'vitest'
import type { Snack } from '../../shared/types'
import { SEED_SNACKS } from '../src/db/seed'
import {
  computeEuclideanNutritionalDistance,
  computeSwapDifference,
  recommendSwaps
} from '../src/services/swapRecommender'

const mockSnacks: Snack[] = SEED_SNACKS.map((s, idx) => ({
  ...s,
  id: idx + 1
}))

describe('swapRecommender', () => {
  it('returns 2-3 healthier alternatives and never includes the target snack', () => {
    const samosa = mockSnacks.find(s => s.name === 'Samosa')!
    const bakedSoya = mockSnacks.find(s => s.name === 'Baked Soya Crisps')!
    const rules = [
      {
        from_snack_id: samosa.id,
        to_snack_id: bakedSoya.id,
        shared_tags: ['crunchy', 'savory'],
        priority: 1
      }
    ]

    const res = recommendSwaps(samosa, mockSnacks, rules, 3)

    expect(res.isAlreadyHealthy).toBe(false)
    expect(res.recommendations.length).toBeGreaterThanOrEqual(2)
    expect(res.recommendations.length).toBeLessThanOrEqual(3)
    expect(res.recommendations.some(r => r.id === samosa.id)).toBe(false)
    expect(res.recommendations[0].name).toBe('Baked Soya Crisps')
    expect(res.recommendations[0].differences.calories).toBe(-160)
  })

  it('matches Potato Chips to Roasted Salted Makhana with ~90 kcal saved, ~73% less sat fat, +4g protein', () => {
    const chips = mockSnacks.find(s => s.name === 'Potato Chips')!
    const makhana = mockSnacks.find(s => s.name === 'Roasted Salted Makhana')!

    const diff = computeSwapDifference(chips, makhana)
    expect(diff.calories).toBe(-90)
    expect(diff.protein).toBe(4)
    expect(diff.saturatedFatPct).toBeLessThanOrEqual(-70)
  })

  it('flags already-healthy snacks with a positive message', () => {
    const makhana = mockSnacks.find(s => s.name === 'Roasted Salted Makhana')!
    const res = recommendSwaps(makhana, mockSnacks, [], 3)
    expect(res.isAlreadyHealthy).toBe(true)
    expect(res.message).toContain('already a great choice')
  })

  it('computes symmetric non-negative Euclidean nutritional distance', () => {
    const a = mockSnacks[0]
    const b = mockSnacks[1]
    expect(computeEuclideanNutritionalDistance(a, a)).toBe(0)
    expect(computeEuclideanNutritionalDistance(a, b)).toBe(
      computeEuclideanNutritionalDistance(b, a)
    )
  })
})
