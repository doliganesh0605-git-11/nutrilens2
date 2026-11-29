import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearBarcodeCache, lookupBarcode } from '../src/services/openFoodFacts'
import { ExternalServiceError, NotFoundError } from '../src/utils/errors'

describe('openFoodFacts service', () => {
  beforeEach(() => {
    clearBarcodeCache()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('fetches, parses, grades, and caches a valid product', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        status: 1,
        product: {
          product_name: 'Cola Test',
          brands: 'TestBrand',
          serving_size: '330ml',
          categories_tags: ['en:beverages'],
          nutriments: {
            'energy-kcal_100g': 42,
            proteins_100g: 0,
            carbohydrates_100g: 10.6,
            fat_100g: 0,
            'saturated-fat_100g': 0,
            sugars_100g: 10.6,
            fiber_100g: 0,
            sodium_100g: 0.012
          }
        }
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    const first = await lookupBarcode('5449000000996')
    expect(first.name).toBe('Cola Test')
    expect(first.is_beverage).toBe(true)
    expect(first.incompleteData).toBe(false)
    expect(first.nutriScore.grade).toBe('E')

    // Second call should hit in-memory TTL cache
    const second = await lookupBarcode('5449000000996')
    expect(second.name).toBe('Cola Test')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('flags incompleteData when nutrients are missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          status: 1,
          product: {
            product_name: 'Mystery Snack',
            nutriments: { 'energy-kcal_100g': 200 }
          }
        })
      })
    )

    const product = await lookupBarcode('12345678')
    expect(product.incompleteData).toBe(true)
    expect(product.missingFields).toContain('sugar')
    expect(product.missingFields).toContain('sodium')
  })

  it('throws NotFoundError when product status is 0 or HTTP 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({ status: 0 })
      })
    )

    await expect(lookupBarcode('99999999')).rejects.toThrow(NotFoundError)
  })

  it('throws ExternalServiceError after retries on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network down')))
    await expect(lookupBarcode('88888888')).rejects.toThrow(ExternalServiceError)
  })
})
