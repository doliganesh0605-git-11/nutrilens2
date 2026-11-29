export type SnackCategory =
  | 'Packaged Snacks'
  | 'Street Food'
  | 'Beverages'
  | 'Sweet Snacks'
  | 'Healthy Snacks'

export type NutriGrade = 'A' | 'B' | 'C' | 'D' | 'E'
export type TrafficLight = 'green' | 'amber' | 'red'

export interface NutritionProfile {
  calories: number
  protein: number
  carbohydrates: number
  total_fat: number
  saturated_fat: number
  sugar: number
  fiber: number
  sodium: number
  fruit_veg_pct?: number
  is_beverage?: boolean
}

export interface NutriScoreBreakdownItem {
  label: string
  value: number
  unit: string
  points: number
  maxPoints: number
  type: 'negative' | 'positive'
  note: string
}

export interface NutriScoreResult {
  score: number
  negativePoints: number
  positivePoints: number
  grade: NutriGrade
  trafficLight: TrafficLight
  reasons: string[]
  breakdown: NutriScoreBreakdownItem[]
}

export interface Snack {
  id: number
  name: string
  category: SnackCategory
  description: string
  image_url: string
  calories: number
  protein: number
  carbohydrates: number
  total_fat: number
  saturated_fat: number
  sugar: number
  fiber: number
  sodium: number
  fruit_veg_pct: number
  is_beverage: boolean
  is_junk: boolean
  serving_size: string
  standard_serving_label: string
  standard_serving_grams: number
  texture_tags: string[]
  flavor_tags: string[]
  ingredients: string
}

export interface SnackWithGrade extends Snack {
  grade: NutriGrade
  score: number
  trafficLight: TrafficLight
  reasons: string[]
  nutriScore: NutriScoreResult
}

export interface SwapDifference {
  calories: number
  protein: number
  sugar: number
  sodium: number
  saturated_fat: number
  fiber: number
  caloriesPct: number | null
  sugarPct: number | null
  sodiumPct: number | null
  saturatedFatPct: number | null
}

export interface SwapRecommendation extends SnackWithGrade {
  distanceScore: number
  sharedTags: string[]
  whySwap: string
  benefit: string
  differences: SwapDifference
}

export interface SwapRecommendationsResponse {
  original: SnackWithGrade
  isAlreadyHealthy: boolean
  message: string
  recommendations: SwapRecommendation[]
}

export interface ExerciseEquivalency {
  calories: number
  walkingMinutes: number
  joggingMinutes: number
  cyclingMinutes: number
  summary: string
}

export interface CompareResponse {
  original: SnackWithGrade
  alternative: SnackWithGrade
  savings: SwapDifference
  summary: string
}

export interface SwapLog {
  id: number
  user_id: string
  original_snack_id: number
  alternative_snack_id: number
  created_at: string
  original_name: string
  alternative_name: string
  original_calories: number
  alternative_calories: number
  original_sugar: number
  alternative_sugar: number
  original_sodium: number
  alternative_sodium: number
  original_protein: number
  alternative_protein: number
  original_saturated_fat: number
  alternative_saturated_fat: number
}

export interface SwapStats {
  total: number
  calories: number
  sugar: number
  sodium: number
  protein: number
  saturated_fat: number
  activity: SwapLog[]
}

export interface PaginatedResponse<T> {
  data: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ApiSuccessResponse<T> {
  success: true
  data: T
}

export interface ApiErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export interface BarcodeProduct {
  barcode: string
  name: string
  brand: string
  image_url: string | null
  serving_size: string
  is_beverage: boolean
  incompleteData: boolean
  missingFields: string[]
  nutrition: NutritionProfile
  nutriScore: NutriScoreResult
  exercise: ExerciseEquivalency
}

export interface ChallengeTask {
  day: number
  title: string
  description: string
}

export interface ChallengeProgress {
  day: number
  completed: boolean
  completed_at: string | null
}

export interface SnackHack {
  id: number
  name: string
  image_url: string
  ingredients: string
  preparation: string
  minutes: number
  cost_inr: number
  convenience: string
}
