import type {
  CreateTenantPayload,
  TenantListResponse,
  TenantQueryParams,
} from 'entities/model/tenant.model'
import {
  useMoveOutTenantMutation,
  useSaveTenantMutation,
} from 'entities/mutation/tenants.mutation'
import { ROOMS_QUERY_KEY } from 'entities/query/rooms.query'
import {
  TENANTS_QUERY_KEY,
  useTenantsQuery,
} from 'entities/query/tenants.query'
import { useResetQuery, useSyncQuery } from 'shared/query'

export function useTenantsState(params: TenantQueryParams = {}) {
  const { tenants, total, isLoading, error } = useTenantsQuery(params)
  const queryKey = [
    TENANTS_QUERY_KEY,
    params.isActive ?? 'all',
    params.roomId ?? '',
    params.search ?? '',
    params.offset ?? 0,
    params.limit ?? 50,
  ]
  const syncTenants = useSyncQuery<TenantListResponse>(queryKey)
  const resetRooms = useResetQuery([ROOMS_QUERY_KEY])

  const saveMutation = useSaveTenantMutation({
    onSuccess: (saved) => {
      syncTenants((prev) => {
        if (!prev) {
          return { items: [saved], total: 1 }
        }
        const exists = prev.items.some((t) => t.id === saved.id)
        const items = exists
          ? prev.items.map((t) => (t.id === saved.id ? saved : t))
          : [saved, ...prev.items]
        return { items, total: exists ? prev.total : prev.total + 1 }
      })
      resetRooms()
    },
  })

  const moveOutMutation = useMoveOutTenantMutation({
    onSuccess: (updated) => {
      syncTenants((prev) => {
        if (!prev) {
          return { items: [updated], total: 1 }
        }
        return {
          ...prev,
          items: prev.items.map((t) => (t.id === updated.id ? updated : t)),
        }
      })
      resetRooms()
    },
  })

  return {
    tenants,
    total,
    isLoading,
    error,
    isSaving: saveMutation.isPending,
    isMovingOut: moveOutMutation.isPending,
    saveTenant: (payload: CreateTenantPayload) =>
      saveMutation.mutateAsync(payload),
    moveOutTenant: (options: { id: string; moveOutDate?: string }) =>
      moveOutMutation.mutateAsync(options),
  }
}
