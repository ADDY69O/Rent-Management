import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { dashboardApi } from 'entities/api/dashboard.api'
import { paymentsApi } from 'entities/api/payments.api'
import type { ReminderTriggerResult } from 'entities/model/dashboard.model'
import type {
  CreatePaymentPayload,
  Payment,
} from 'entities/model/payment.model'

export function useCreatePaymentMutation(
  options: UseMutationOptions<Payment, Error, CreatePaymentPayload> = {},
) {
  return useMutation({
    mutationFn: paymentsApi.create,
    ...options,
  })
}

export function useDeletePaymentMutation(
  options: UseMutationOptions<void, Error, string> = {},
) {
  return useMutation({
    mutationFn: (id) => {
      if (!id) {
        return Promise.resolve()
      }
      return paymentsApi.remove(id)
    },
    ...options,
  })
}

export function useTriggerRemindersMutation(
  options: UseMutationOptions<ReminderTriggerResult, Error, void> = {},
) {
  return useMutation({
    mutationFn: dashboardApi.triggerReminders,
    ...options,
  })
}
