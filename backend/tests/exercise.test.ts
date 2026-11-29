import { describe, expect, it } from 'vitest'
import { calculateExerciseEquivalency } from '../src/services/exercise'

describe('calculateExerciseEquivalency', () => {
  it('computes walking, jogging, and cycling minutes for Samosa (262 kcal)', () => {
    const res = calculateExerciseEquivalency(262)
    expect(res.calories).toBe(262)
    expect(res.walkingMinutes).toBeGreaterThan(res.cyclingMinutes)
    expect(res.cyclingMinutes).toBeGreaterThan(res.joggingMinutes)
    expect(res.joggingMinutes).toBeGreaterThan(25)
    expect(res.summary).toContain('262 kcal')
  })

  it('returns 0 minutes for 0 or negative calories', () => {
    expect(calculateExerciseEquivalency(0).walkingMinutes).toBe(0)
    expect(calculateExerciseEquivalency(-50).joggingMinutes).toBe(0)
  })
})
