import type {
  DashboardSummary,
  PublicReceiptResponse,
  ReminderTriggerResult,
} from 'entities/model/dashboard.model'
import { httpClient } from 'shared/api/httpClient'

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummary> {
    const res = await httpClient.get<DashboardSummary>('/dashboard/summary')
    return res.data
  },

  async triggerReminders(): Promise<ReminderTriggerResult> {
    const res = await httpClient.post<ReminderTriggerResult>(
      '/notifications/trigger-reminders',
    )
    return res.data
  },
}

export const publicApi = {
  async getReceiptByToken(shareToken: string): Promise<PublicReceiptResponse> {
    const res = await httpClient.get<PublicReceiptResponse>(
      `/public/bills/${shareToken}`,
    )
    return res.data
  },

  getPdfDownloadUrl(shareToken: string): string {
    const base =
      import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api'
    return `${base}/public/bills/${shareToken}/pdf`
  },
}
