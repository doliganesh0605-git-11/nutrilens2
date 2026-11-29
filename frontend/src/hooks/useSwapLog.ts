import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createSwapLog,
  deleteSwapLog,
  fetchSwapLogs,
  fetchSwapStats,
  getOrCreateUserId
} from '../api'
import type { SnackWithGrade, SwapLog, SwapStats } from '../types'

const OFFLINE_LOGS_KEY = 'nutrilens_offline_swap_logs'

function readOfflineLogs(): SwapLog[] {
  try {
    const raw = window.localStorage.getItem(OFFLINE_LOGS_KEY)
    return raw ? (JSON.parse(raw) as SwapLog[]) : []
  } catch {
    return []
  }
}

function writeOfflineLogs(logs: SwapLog[]): void {
  try {
    window.localStorage.setItem(OFFLINE_LOGS_KEY, JSON.stringify(logs))
  } catch {
    // ignore storage quota errors
  }
}

export function computeStatsFromLogs(logs: SwapLog[]): SwapStats {
  const totals = logs.reduce(
    (acc, row) => ({
      calories: acc.calories + (row.original_calories - row.alternative_calories),
      sugar: acc.sugar + (row.original_sugar - row.alternative_sugar),
      sodium: acc.sodium + (row.original_sodium - row.alternative_sodium),
      protein: acc.protein + (row.alternative_protein - row.original_protein),
      saturated_fat: acc.saturated_fat + (row.original_saturated_fat - row.alternative_saturated_fat)
    }),
    { calories: 0, sugar: 0, sodium: 0, protein: 0, saturated_fat: 0 }
  )

  return {
    total: logs.length,
    calories: Math.round(totals.calories * 10) / 10,
    sugar: Math.round(totals.sugar * 10) / 10,
    sodium: Math.round(totals.sodium * 10) / 10,
    protein: Math.round(totals.protein * 10) / 10,
    saturated_fat: Math.round(totals.saturated_fat * 10) / 10,
    activity: logs
  }
}

export function useSwapLog() {
  const queryClient = useQueryClient()

  const logsQuery = useQuery({
    queryKey: ['swap-logs'],
    queryFn: async ({ signal }) => {
      try {
        const data = await fetchSwapLogs(signal)
        writeOfflineLogs(data)
        return { logs: data, offline: false }
      } catch {
        return { logs: readOfflineLogs(), offline: true }
      }
    }
  })

  const statsQuery = useQuery({
    queryKey: ['swap-stats'],
    queryFn: async ({ signal }) => {
      try {
        const stats = await fetchSwapStats(signal)
        return { stats, offline: false }
      } catch {
        return { stats: computeStatsFromLogs(readOfflineLogs()), offline: true }
      }
    }
  })

  const logMutation = useMutation({
    mutationFn: async ({
      original,
      alternative
    }: {
      original: SnackWithGrade
      alternative: SnackWithGrade
    }) => {
      try {
        const res = await createSwapLog(original.id, alternative.id)
        return { ...res, offline: false }
      } catch (err: unknown) {
        // Re-throw 4xx client errors (like duplicate or self-swap)
        if (
          typeof err === 'object' &&
          err !== null &&
          'response' in err &&
          (err as { response?: { status?: number } }).response?.status &&
          (err as { response: { status: number } }).response.status < 500
        ) {
          throw err
        }
        // Network/5xx error -> fallback to LocalStorage
        const offlineLog: SwapLog = {
          id: Date.now(),
          user_id: getOrCreateUserId(),
          original_snack_id: original.id,
          alternative_snack_id: alternative.id,
          created_at: new Date().toISOString(),
          original_name: original.name,
          alternative_name: alternative.name,
          original_calories: original.calories,
          alternative_calories: alternative.calories,
          original_sugar: original.sugar,
          alternative_sugar: alternative.sugar,
          original_sodium: original.sodium,
          alternative_sodium: alternative.sodium,
          original_protein: original.protein,
          alternative_protein: alternative.protein,
          original_saturated_fat: original.saturated_fat,
          alternative_saturated_fat: alternative.saturated_fat
        }
        const current = readOfflineLogs()
        writeOfflineLogs([offlineLog, ...current])
        return {
          id: offlineLog.id,
          message: 'Saved offline (LocalStorage fallback)',
          warning:
            alternative.calories > original.calories
              ? `Note: ${alternative.name} has more calories than ${original.name}.`
              : null,
          offline: true
        }
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['swap-logs'] })
      void queryClient.invalidateQueries({ queryKey: ['swap-stats'] })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        await deleteSwapLog(id)
      } catch {
        const filtered = readOfflineLogs().filter(item => item.id !== id)
        writeOfflineLogs(filtered)
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['swap-logs'] })
      void queryClient.invalidateQueries({ queryKey: ['swap-stats'] })
    }
  })

  return {
    logs: logsQuery.data?.logs ?? [],
    stats: statsQuery.data?.stats ?? computeStatsFromLogs([]),
    isOffline: Boolean(logsQuery.data?.offline || statsQuery.data?.offline),
    isLoading: logsQuery.isLoading || statsQuery.isLoading,
    logSwap: logMutation.mutateAsync,
    isLogging: logMutation.isPending,
    deleteSwap: deleteMutation.mutateAsync,
    refetch: () => {
      void logsQuery.refetch()
      void statsQuery.refetch()
    }
  }
}
