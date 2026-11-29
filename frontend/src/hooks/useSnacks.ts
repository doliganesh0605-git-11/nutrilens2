import { useQuery } from '@tanstack/react-query'
import { fetchSnackById, fetchSnacks, fetchSwapsForSnack, type SnackQueryParams } from '../api'

export function useSnacks(params: SnackQueryParams) {
  return useQuery({
    queryKey: ['snacks', params],
    queryFn: ({ signal }) => fetchSnacks(params, signal),
    staleTime: 60_000
  })
}

export function useSnackDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['snack', id],
    queryFn: ({ signal }) => fetchSnackById(id!, signal),
    enabled: Boolean(id),
    retry: false
  })
}

export function useSnackSwaps(id: string | number | undefined) {
  return useQuery({
    queryKey: ['snack-swaps', id],
    queryFn: ({ signal }) => fetchSwapsForSnack(id!, signal),
    enabled: Boolean(id),
    staleTime: 60_000
  })
}
