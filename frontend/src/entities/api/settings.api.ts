import type {
  PropertySettings,
  UpdateSettingsPayload,
} from 'entities/model/settings.model'
import { httpClient } from 'shared/api/httpClient'

export const settingsApi = {
  async getSettings(): Promise<PropertySettings> {
    const res = await httpClient.get<PropertySettings>('/settings')
    return res.data
  },

  async updateSettings(
    payload: UpdateSettingsPayload,
  ): Promise<PropertySettings> {
    const res = await httpClient.patch<PropertySettings>('/settings', payload)
    return res.data
  },
}
