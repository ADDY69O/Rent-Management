import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { settingsApi } from 'entities/api/settings.api'
import type {
  PropertySettings,
  UpdateSettingsPayload,
} from 'entities/model/settings.model'

export function useUpdateSettingsMutation(
  options: UseMutationOptions<PropertySettings, Error, UpdateSettingsPayload> = {},
) {
  return useMutation({
    mutationFn: settingsApi.updateSettings,
    ...options,
  })
}
