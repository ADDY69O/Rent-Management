import { useQuery } from '@tanstack/react-query'
import { tenantsApi } from 'entities/api/tenants.api'
import type { TenantQueryParams } from 'entities/model/tenant.model'

export const TENANTS_QUERY_KEY = 'TENANTS'

export function useTenantsQuery(params: TenantQueryParams = {}) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [
      TENANTS_QUERY_KEY,
      params.isActive ?? 'all',
      params.roomId ?? '',
      params.search ?? '',
      params.offset ?? 0,
      params.limit ?? 50,
    ],
    queryFn: () => tenantsApi.list({ limit: 50, ...params }),
  })

  return {
    tenants: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
    refetch,
  }
}
