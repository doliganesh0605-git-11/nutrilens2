import type { NutriGrade, SnackCategory, TrafficLight } from '../../../shared/types'

export const SNACK_CATEGORIES: readonly SnackCategory[] = [
  'Packaged Snacks',
  'Street Food',
  'Beverages',
  'Sweet Snacks',
  'Healthy Snacks'
] as const

export const SORT_OPTIONS = ['name', 'calories', 'protein', 'health'] as const
export type SortOption = (typeof SORT_OPTIONS)[number]

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
  MAX_LIMIT: 50
} as const

export const SUGAR_CUBE_GRAMS = 4

export const EXERCISE_MET_VALUES = {
  WEIGHT_KG: 70,
  WALKING_MET: 3.5,
  JOGGING_MET: 7.0,
  CYCLING_MET: 6.0
} as const

/**
 * Official FSANZ / British-French Nutri-Score thresholds per 100g (or 100ml for beverages).
 * Energy is converted from kcal to kJ using 1 kcal = 4.184 kJ.
 */
export const KCAL_TO_KJ = 4.184

export const NUTRI_SCORE_THRESHOLDS = {
  ENERGY_KJ_FOOD: [335, 670, 1005, 1340, 1675, 2010, 2345, 2680, 3015, 3350],
  ENERGY_KJ_BEVERAGE: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270],
  SUGAR_G_FOOD: [4.5, 9, 13.5, 18, 22.5, 27, 31, 36, 40, 45],
  SUGAR_G_BEVERAGE: [0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12, 13.5],
  SAT_FAT_G: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  SODIUM_MG: [90, 180, 270, 360, 450, 540, 630, 720, 810, 900],
  FIBER_G: [0.9, 1.9, 2.8, 3.7, 4.7],
  PROTEIN_G: [1.6, 3.2, 4.8, 6.4, 8.0],
  FRUIT_VEG_FOOD_POINTS: [
    { minPct: 80, points: 5 },
    { minPct: 60, points: 2 },
    { minPct: 40, points: 1 }
  ],
  FRUIT_VEG_BEV_POINTS: [
    { minPct: 80, points: 10 },
    { minPct: 60, points: 4 },
    { minPct: 40, points: 2 }
  ]
} as const

export const NUTRI_SCORE_GRADE_MAP: Array<{ maxScore: number; grade: NutriGrade; trafficLight: TrafficLight }> = [
  { maxScore: -1, grade: 'A', trafficLight: 'green' },
  { maxScore: 2, grade: 'B', trafficLight: 'green' },
  { maxScore: 10, grade: 'C', trafficLight: 'amber' },
  { maxScore: 18, grade: 'D', trafficLight: 'amber' },
  { maxScore: Number.POSITIVE_INFINITY, grade: 'E', trafficLight: 'red' }
]

export const NUTRI_SCORE_BEVERAGE_GRADE_MAP: Array<{ maxScore: number; grade: NutriGrade; trafficLight: TrafficLight }> = [
  { maxScore: 1, grade: 'B', trafficLight: 'green' },
  { maxScore: 5, grade: 'C', trafficLight: 'amber' },
  { maxScore: 9, grade: 'D', trafficLight: 'amber' },
  { maxScore: Number.POSITIVE_INFINITY, grade: 'E', trafficLight: 'red' }
]

export const SWAP_WEIGHTS = {
  calories: 0.3,
  sugar: 0.25,
  saturated_fat: 0.2,
  sodium: 0.15,
  protein: 0.1
} as const
