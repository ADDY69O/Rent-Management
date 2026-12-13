import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { billsApi } from 'entities/api/bills.api'
import type { CreateBillPayload, RentBill } from 'entities/model/bill.model'

export function useSaveBillMutation(
  options: UseMutationOptions<RentBill, Error, CreateBillPayload> = {},
) {
  return useMutation({
    mutationFn: (payload) => {
      const { id, ...cleanPayload } = payload
      if (id) {
        return billsApi.update({ id, payload: cleanPayload })
      }
      return billsApi.create(cleanPayload)
    },
    ...options,
  })
}

export function useDeleteBillMutation(
  options: UseMutationOptions<void, Error, string> = {},
) {
  return useMutation({
    mutationFn: (id) => {
      if (!id) {
        return Promise.resolve()
      }
      return billsApi.remove(id)
    },
    ...options,
  })
}
