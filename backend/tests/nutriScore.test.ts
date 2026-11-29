import { describe, expect, it } from 'vitest'
import { SEED_SNACKS } from '../src/db/seed'
import { calculateNutriScore } from '../src/services/nutriScore'

describe('calculateNutriScore (FSANZ / British-French model)', () => {
  it('assigns Grade A and green traffic light to nutrient-dense whole foods', () => {
    const result = calculateNutriScore({
      calories: 52,
      protein: 0.3,
      carbohydrates: 14,
      total_fat: 0.2,
      saturated_fat: 0.1,
      sugar: 10.4,
      fiber: 2.4,
      sodium: 1,
      fruit_veg_pct: 100,
      is_beverage: false
    })
    expect(result.grade).toBe('A')
    expect(result.trafficLight).toBe('green')
    expect(result.score).toBeLessThanOrEqual(-1)
  })

  it('assigns Grade E and red traffic light to Samosa and Potato Chips', () => {
    const samosa = SEED_SNACKS.find(s => s.name === 'Samosa')!
    const chips = SEED_SNACKS.find(s => s.name === 'Potato Chips')!

    const samosaScore = calculateNutriScore(samosa)
    const chipsScore = calculateNutriScore(chips)

    expect(samosaScore.grade).toBe('E')
    expect(samosaScore.trafficLight).toBe('red')
    expect(chipsScore.grade).toBe('E')
    expect(chipsScore.trafficLight).toBe('red')
  })

  it('grades 8+ known snacks accurately across A-E', () => {
    const expectations: Array<[string, string[]]> = [
      ['Roasted Salted Makhana', ['A']],
      ['Baked Soya Crisps', ['A']],
      ['Roasted Chana', ['A']],
      ['Greek Yogurt & Fruit', ['A']],
      ['Sparkling Lemon Water', ['A']],
      ['Cola', ['D', 'E']],
      ['Milk Chocolate Bar', ['E']],
      ['Cream Biscuits', ['E']]
    ]

    for (const [name, allowed] of expectations) {
      const snack = SEED_SNACKS.find(s => s.name === name)
      expect(snack, `Missing seed snack ${name}`).toBeDefined()
      const res = calculateNutriScore(snack!)
      expect(allowed).toContain(res.grade)
    }
  })

  it('applies the FSANZ protein cap when N >= 11 and fruit/veg < 80%', () => {
    const res = calculateNutriScore({
      calories: 500, // 2092 kJ -> 6 pts
      protein: 15, // would be 5 pts, but capped at 0
      carbohydrates: 50,
      total_fat: 25,
      saturated_fat: 6, // 5 pts -> N = 11+
      sugar: 10, // 2 pts
      fiber: 1, // 1 pt
      sodium: 300, // 3 pts
      fruit_veg_pct: 20, // 0 pts (< 5)
      is_beverage: false
    })

    const proteinItem = res.breakdown.find(b => b.label === 'Protein')!
    expect(res.negativePoints).toBeGreaterThanOrEqual(11)
    expect(proteinItem.points).toBe(0)
  })

  it('handles zero and missing-like values safely without NaN', () => {
    const res = calculateNutriScore({
      calories: 0,
      protein: 0,
      carbohydrates: 0,
      total_fat: 0,
      saturated_fat: 0,
      sugar: 0,
      fiber: 0,
      sodium: 0
    })
    expect(res.score).toBe(0)
    expect(res.grade).toBe('B')
  })
})
