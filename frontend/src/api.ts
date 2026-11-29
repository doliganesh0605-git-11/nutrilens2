import axios from 'axios'
import type {
  ApiSuccessResponse,
  BarcodeProduct,
  ChallengeProgress,
  ChallengeTask,
  CompareResponse,
  ExerciseEquivalency,
  NutriGrade,
  PaginatedResponse,
  SnackCategory,
  SnackHack,
  SnackWithGrade,
  SwapLog,
  SwapRecommendationsResponse,
  SwapStats
} from './types'

const USER_ID_KEY = 'nutrilens_user_id'

export function getOrCreateUserId(): string {
  try {
    const existing = window.localStorage.getItem(USER_ID_KEY)
    if (existing) return existing
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : '11111111-1111-4111-8111-111111111111'
    window.localStorage.setItem(USER_ID_KEY, generated)
    return generated
  } catch {
    return '11111111-1111-4111-8111-111111111111'
  }
}

export const api = axios.create({
  baseURL: '/api/v1',
  timeout: 10000
})

api.interceptors.request.use(config => {
  config.headers.set('X-User-Id', getOrCreateUserId())
  return config
})

export interface SnackQueryParams {
  page?: number
  limit?: number
  q?: string
  category?: SnackCategory | 'All Snacks'
  grade?: NutriGrade
  sort?: 'name' | 'calories' | 'protein' | 'health'
}

export async function fetchSnacks(
  params: SnackQueryParams,
  signal?: AbortSignal
): Promise<PaginatedResponse<SnackWithGrade>> {
  const cleanParams: Record<string, string | number> = {}
  if (params.page) cleanParams.page = params.page
  if (params.limit) cleanParams.limit = params.limit
  if (params.q && params.q.trim()) cleanParams.q = params.q.trim()
  if (params.category && params.category !== 'All Snacks') cleanParams.category = params.category
  if (params.grade) cleanParams.grade = params.grade
  if (params.sort) cleanParams.sort = params.sort

  const res = await api.get<ApiSuccessResponse<PaginatedResponse<SnackWithGrade>>>('/snacks', {
    params: cleanParams,
    signal
  })
  return res.data.data
}

export async function fetchSnackById(id: string | number, signal?: AbortSignal): Promise<SnackWithGrade> {
  const res = await api.get<ApiSuccessResponse<SnackWithGrade>>(`/snacks/${id}`, { signal })
  return res.data.data
}

export async function fetchSwapsForSnack(
  id: string | number,
  signal?: AbortSignal
): Promise<SwapRecommendationsResponse> {
  const res = await api.get<ApiSuccessResponse<SwapRecommendationsResponse>>(`/snacks/${id}/swaps`, {
    signal
  })
  return res.data.data
}

export async function fetchExerciseForSnack(
  id: string | number,
  signal?: AbortSignal
): Promise<ExerciseEquivalency> {
  const res = await api.get<ApiSuccessResponse<ExerciseEquivalency>>(`/snacks/${id}/exercise`, {
    signal
  })
  return res.data.data
}

export async function fetchCompare(
  a: string | number,
  b: string | number,
  signal?: AbortSignal
): Promise<CompareResponse> {
  const res = await api.get<ApiSuccessResponse<CompareResponse>>('/compare', {
    params: { a, b },
    signal
  })
  return res.data.data
}

export async function fetchSwapLogs(signal?: AbortSignal): Promise<SwapLog[]> {
  const res = await api.get<ApiSuccessResponse<SwapLog[]>>('/swaps/logs', { signal })
  return res.data.data
}

export async function fetchSwapStats(signal?: AbortSignal): Promise<SwapStats> {
  const res = await api.get<ApiSuccessResponse<SwapStats>>('/swaps/stats', { signal })
  return res.data.data
}

export async function createSwapLog(
  originalSnackId: number,
  alternativeSnackId: number
): Promise<{ id: number; message: string; warning: string | null }> {
  const res = await api.post<
    ApiSuccessResponse<{ id: number; message: string; warning: string | null }>
  >('/swaps/logs', {
    original_snack_id: originalSnackId,
    alternative_snack_id: alternativeSnackId
  })
  return res.data.data
}

export async function deleteSwapLog(id: number): Promise<void> {
  await api.delete(`/swaps/logs/${id}`)
}

export async function fetchChallenges(signal?: AbortSignal): Promise<ChallengeTask[]> {
  const res = await api.get<ApiSuccessResponse<ChallengeTask[]>>('/challenges', { signal })
  return res.data.data
}

export async function fetchChallengeProgress(signal?: AbortSignal): Promise<ChallengeProgress[]> {
  const res = await api.get<ApiSuccessResponse<ChallengeProgress[]>>('/challenges/progress', {
    signal
  })
  return res.data.data
}

export async function updateChallengeProgress(
  day: number,
  completed: boolean
): Promise<ChallengeProgress> {
  const res = await api.post<ApiSuccessResponse<ChallengeProgress>>('/challenges/progress', {
    day,
    completed
  })
  return res.data.data
}

export async function fetchHacks(signal?: AbortSignal): Promise<SnackHack[]> {
  const res = await api.get<ApiSuccessResponse<SnackHack[]>>('/snack-hacks', { signal })
  return res.data.data
}

export async function lookupBarcodeApi(code: string, signal?: AbortSignal): Promise<BarcodeProduct> {
  const res = await api.get<ApiSuccessResponse<BarcodeProduct>>(`/barcode/${encodeURIComponent(code)}`, {
    signal
  })
  return res.data.data
}
