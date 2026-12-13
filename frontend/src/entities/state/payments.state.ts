import type { CreatePaymentPayload } from 'entities/model/payment.model'
import {
  useCreatePaymentMutation,
  useDeletePaymentMutation,
} from 'entities/mutation/payments.mutation'
import {
  BILL_DETAIL_QUERY_KEY,
  BILLS_QUERY_KEY,
} from 'entities/query/bills.query'
import { DASHBOARD_SUMMARY_QUERY_KEY } from 'entities/query/dashboard.query'
import {
  PAYMENTS_QUERY_KEY,
  usePaymentsByBillQuery,
} from 'entities/query/payments.query'
import { useResetQuery } from 'shared/query'

export function usePaymentsState(billId: string | undefined) {
  const { payments, total, isLoading, error } = usePaymentsByBillQuery(billId)
  const resetPayments = useResetQuery([PAYMENTS_QUERY_KEY, billId ?? ''])
  const resetBillDetail = useResetQuery([BILL_DETAIL_QUERY_KEY, billId ?? ''])
  const resetBills = useResetQuery([BILLS_QUERY_KEY])
  const resetDashboard = useResetQuery([DASHBOARD_SUMMARY_QUERY_KEY])

  const syncAll = () => {
    resetPayments()
    resetBillDetail()
    resetBills()
    resetDashboard()
  }

  const createMutation = useCreatePaymentMutation({ onSuccess: syncAll })
  const deleteMutation = useDeletePaymentMutation({ onSuccess: syncAll })

  return {
    payments,
    total,
    isLoading,
    error,
    isSaving: createMutation.isPending,
    isDeleting: deleteMutation.isPending,
    createPayment: (payload: CreatePaymentPayload) =>
      createMutation.mutateAsync(payload),
    deletePayment: (id: string) => deleteMutation.mutateAsync(id),
  }
}
