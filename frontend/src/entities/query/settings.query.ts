import { useQuery } from '@tanstack/react-query'
import { settingsApi } from 'entities/api/settings.api'

export const SETTINGS_QUERY_KEY = 'SETTINGS'

export function useSettingsQuery() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [SETTINGS_QUERY_KEY],
    queryFn: settingsApi.getSettings,
  })

  return {
    settings: data,
    isLoading,
    error,
    refetch,
  }
}
