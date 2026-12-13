import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { tenantPortalApi } from 'entities/api/tenant-portal.api'
import type {
  TenantAuthResponse,
  TenantOtpRequestPayload,
  TenantOtpRequestResponse,
  TenantVerifyOtpPayload,
} from 'entities/model/tenant-portal.model'

export function useRequestTenantOtpMutation(
  options: UseMutationOptions<
    TenantOtpRequestResponse,
    Error,
    TenantOtpRequestPayload
  > = {},
) {
  return useMutation({
    mutationFn: tenantPortalApi.requestOtp,
    ...options,
  })
}

export function useVerifyTenantOtpMutation(
  options: UseMutationOptions<
    TenantAuthResponse,
    Error,
    TenantVerifyOtpPayload
  > = {},
) {
  return useMutation({
    mutationFn: tenantPortalApi.verifyOtp,
    ...options,
  })
}
