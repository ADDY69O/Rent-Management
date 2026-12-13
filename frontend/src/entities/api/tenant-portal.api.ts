import type {
  TenantAuthResponse,
  TenantOtpRequestPayload,
  TenantOtpRequestResponse,
  TenantPortalDashboard,
  TenantVerifyOtpPayload,
} from 'entities/model/tenant-portal.model'
import { httpClient, tenantHttpClient } from 'shared/api/httpClient'

export const tenantPortalApi = {
  async requestOtp(
    payload: TenantOtpRequestPayload,
  ): Promise<TenantOtpRequestResponse> {
    const res = await httpClient.post<TenantOtpRequestResponse>(
      '/auth/tenant/request-otp',
      payload,
    )
    return res.data
  },

  async verifyOtp(
    payload: TenantVerifyOtpPayload,
  ): Promise<TenantAuthResponse> {
    const res = await httpClient.post<TenantAuthResponse>(
      '/auth/tenant/verify-otp',
      payload,
    )
    return res.data
  },

  async getMyDashboard(): Promise<TenantPortalDashboard> {
    const res = await tenantHttpClient.get<TenantPortalDashboard>(
      '/tenant-portal/me',
    )
    return res.data
  },
}
