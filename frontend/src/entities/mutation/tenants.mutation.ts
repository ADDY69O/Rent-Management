import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { tenantsApi } from 'entities/api/tenants.api'
import type { CreateTenantPayload, Tenant } from 'entities/model/tenant.model'

export function useSaveTenantMutation(
  options: UseMutationOptions<Tenant, Error, CreateTenantPayload> = {},
) {
  return useMutation({
    mutationFn: (payload) => {
      const { id, ...cleanPayload } = payload
      if (id) {
        return tenantsApi.update({
          id,
          payload: {
            name: cleanPayload.name,
            phone: cleanPayload.phone,
            email: cleanPayload.email,
            billingDayOfMonth: cleanPayload.billingDayOfMonth,
            monthlyRent: cleanPayload.monthlyRent,
            electricityRatePerUnit: cleanPayload.electricityRatePerUnit,
            securityDeposit: cleanPayload.securityDeposit,
            kycDocumentUrl: cleanPayload.kycDocumentUrl,
            notes: cleanPayload.notes,
          },
        })
      }
      return tenantsApi.create(cleanPayload)
    },
    ...options,
  })
}

export function useMoveOutTenantMutation(
  options: UseMutationOptions<
    Tenant,
    Error,
    { id: string; moveOutDate?: string }
  > = {},
) {
  return useMutation({
    mutationFn: tenantsApi.moveOut,
    ...options,
  })
}
