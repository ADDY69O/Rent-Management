import { useQuery } from '@tanstack/react-query'
import { tenantPortalApi } from 'entities/api/tenant-portal.api'
import { TENANT_TOKEN_STORAGE_KEY } from 'shared/api/httpClient'

export const TENANT_PORTAL_QUERY_KEY = 'TENANT_PORTAL'

export function useTenantPortalQuery() {
  const hasToken = Boolean(localStorage.getItem(TENANT_TOKEN_STORAGE_KEY))
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [TENANT_PORTAL_QUERY_KEY],
    queryFn: tenantPortalApi.getMyDashboard,
    enabled: hasToken,
    retry: false,
  })

  return {
    portal: data,
    hasToken,
    isLoading: hasToken ? isLoading : false,
    error,
    refetch,
  }
}
