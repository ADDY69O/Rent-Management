import { useQueryClient, type QueryKey } from '@tanstack/react-query'
import { useCallback } from 'react'

export function useSyncQuery<TData>(queryKey: QueryKey) {
  const queryClient = useQueryClient()

  return useCallback(
    (updater: TData | ((prev: TData | undefined) => TData)) => {
      queryClient.setQueryData<TData>(queryKey, updater)
    },
    [queryClient, queryKey],
  )
}

export function useResetQuery(queryKey: QueryKey) {
  const queryClient = useQueryClient()

  return useCallback(() => {
    void queryClient.invalidateQueries({ queryKey })
  }, [queryClient, queryKey])
}

export function useStateQuery<TData>(queryKey: QueryKey): TData | undefined {
  const queryClient = useQueryClient()
  return queryClient.getQueryData<TData>(queryKey)
}
