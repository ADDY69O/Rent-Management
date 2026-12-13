import type {
  PropertySettings,
  UpdateSettingsPayload,
} from 'entities/model/settings.model'
import { useUpdateSettingsMutation } from 'entities/mutation/settings.mutation'
import {
  SETTINGS_QUERY_KEY,
  useSettingsQuery,
} from 'entities/query/settings.query'
import { useSyncQuery } from 'shared/query'

export function useSettingsState() {
  const { settings, isLoading, error } = useSettingsQuery()
  const syncSettings = useSyncQuery<PropertySettings>([SETTINGS_QUERY_KEY])

  const updateMutation = useUpdateSettingsMutation({
    onSuccess: (updated) => {
      syncSettings(updated)
    },
  })

  return {
    settings,
    isLoading,
    error,
    isSaving: updateMutation.isPending,
    updateSettings: (payload: UpdateSettingsPayload) =>
      updateMutation.mutateAsync(payload),
  }
}
