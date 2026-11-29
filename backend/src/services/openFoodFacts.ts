import type { BarcodeProduct, NutritionProfile } from '../../../shared/types'
import { env } from '../config/env'
import { ExternalServiceError, NotFoundError } from '../utils/errors'
import { calculateExerciseEquivalency } from './exercise'
import { calculateNutriScore } from './nutriScore'

interface OpenFoodFactsResponse {
  status: number
  product?: {
    product_name?: string
    brands?: string
    image_front_small_url?: string
    image_url?: string
    serving_size?: string
    categories_tags?: string[]
    nutriments?: Record<string, number | string | undefined>
  }
}

interface CacheEntry {
  data: BarcodeProduct
  expiresAt: number
}

const barcodeCache = new Map<string, CacheEntry>()

export function clearBarcodeCache(): void {
  barcodeCache.clear()
}

function readNum(nutriments: Record<string, number | string | undefined>, key: string): number | null {
  const val = nutriments[key]
  if (val === undefined || val === null || val === '') return null
  const num = Number(val)
  return Number.isFinite(num) && num >= 0 ? num : null
}

async function fetchWithTimeoutAndRetry(url: string, timeoutMs: number, retries = 2): Promise<Response> {
  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'NutriLens-SnackSwap/1.0' }
      })
      clearTimeout(timer)
      if (response.ok || response.status === 404) return response
      lastError = new Error(`Open Food Facts returned status ${response.status}`)
    } catch (err) {
      clearTimeout(timer)
      lastError = err
    }

    if (attempt < retries) {
      const backoffMs = 200 * Math.pow(2, attempt)
      await new Promise(resolve => setTimeout(resolve, backoffMs))
    }
  }
  throw new ExternalServiceError('Unable to reach Open Food Facts API', {
    reason: lastError instanceof Error ? lastError.message : 'Network error'
  })
}

/**
 * Looks up a packaged snack by barcode via the Open Food Facts v2 API,
 * using an in-memory TTL cache and exponential-backoff retries.
 */
export async function lookupBarcode(code: string): Promise<BarcodeProduct> {
  const cached = barcodeCache.get(code)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data
  }

  const url = `${env.OPEN_FOOD_FACTS_BASE_URL}/${encodeURIComponent(code)}.json`
  const response = await fetchWithTimeoutAndRetry(url, env.BARCODE_TIMEOUT_MS)

  if (response.status === 404) {
    throw new NotFoundError(`No product found for barcode ${code}`)
  }

  const payload = (await response.json()) as OpenFoodFactsResponse
  if (payload.status !== 1 || !payload.product) {
    throw new NotFoundError(`No product found for barcode ${code}`)
  }

  const p = payload.product
  const nutriments = p.nutriments ?? {}

  const calories = readNum(nutriments, 'energy-kcal_100g')
  const protein = readNum(nutriments, 'proteins_100g')
  const carbohydrates = readNum(nutriments, 'carbohydrates_100g')
  const totalFat = readNum(nutriments, 'fat_100g')
  const saturatedFat = readNum(nutriments, 'saturated-fat_100g')
  const sugar = readNum(nutriments, 'sugars_100g')
  const fiber = readNum(nutriments, 'fiber_100g')
  const sodiumGrams = readNum(nutriments, 'sodium_100g')
  const saltGrams = readNum(nutriments, 'salt_100g')
  const sodiumMg =
    sodiumGrams !== null
      ? Math.round(sodiumGrams * 1000)
      : saltGrams !== null
        ? Math.round((saltGrams / 2.5) * 1000)
        : null

  const missingFields: string[] = []
  if (calories === null) missingFields.push('calories')
  if (protein === null) missingFields.push('protein')
  if (saturatedFat === null) missingFields.push('saturated_fat')
  if (sugar === null) missingFields.push('sugar')
  if (fiber === null) missingFields.push('fiber')
  if (sodiumMg === null) missingFields.push('sodium')

  const isBeverage = (p.categories_tags ?? []).some(tag => tag.includes('beverages'))

  const nutrition: NutritionProfile = {
    calories: calories ?? 0,
    protein: protein ?? 0,
    carbohydrates: carbohydrates ?? 0,
    total_fat: totalFat ?? 0,
    saturated_fat: saturatedFat ?? 0,
    sugar: sugar ?? 0,
    fiber: fiber ?? 0,
    sodium: sodiumMg ?? 0,
    fruit_veg_pct: readNum(nutriments, 'fruits-vegetables-nuts-estimate-from-ingredients_100g') ?? 0,
    is_beverage: isBeverage
  }

  const nutriScore = calculateNutriScore(nutrition)
  const exercise = calculateExerciseEquivalency(nutrition.calories)

  const result: BarcodeProduct = {
    barcode: code,
    name: p.product_name?.trim() || `Product ${code}`,
    brand: p.brands?.trim() || 'Unknown brand',
    image_url: p.image_front_small_url || p.image_url || null,
    serving_size: p.serving_size?.trim() || (isBeverage ? '100ml' : '100g'),
    is_beverage: isBeverage,
    incompleteData: missingFields.length > 0,
    missingFields,
    nutrition,
    nutriScore,
    exercise
  }

  barcodeCache.set(code, {
    data: result,
    expiresAt: Date.now() + env.BARCODE_CACHE_TTL_MS
  })

  return result
}
