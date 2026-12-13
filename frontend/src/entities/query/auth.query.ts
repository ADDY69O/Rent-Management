import { useQuery } from '@tanstack/react-query'
import { authApi } from 'entities/api/auth.api'
import { AUTH_TOKEN_STORAGE_KEY } from 'shared/api/httpClient'

export const SETUP_STATUS_QUERY_KEY = 'SETUP_STATUS'
export const ADMIN_PROFILE_QUERY_KEY = 'ADMIN_PROFILE'

export function useSetupStatusQuery() {
  const { data, isLoading, error } = useQuery({
    queryKey: [SETUP_STATUS_QUERY_KEY],
    queryFn: authApi.getSetupStatus,
  })

  return {
    hasAdmin: data?.hasAdmin ?? true,
    isLoading,
    error,
  }
}

export function useAdminProfileQuery() {
  const hasToken = Boolean(localStorage.getItem(AUTH_TOKEN_STORAGE_KEY))
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [ADMIN_PROFILE_QUERY_KEY],
    queryFn: authApi.getProfile,
    enabled: hasToken,
    retry: false,
  })

  return {
    admin: data,
    isLoading: hasToken ? isLoading : false,
    error,
    refetch,
  }
}
