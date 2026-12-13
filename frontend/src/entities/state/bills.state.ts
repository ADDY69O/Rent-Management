import type {
  BillListResponse,
  BillQueryParams,
  CreateBillPayload,
} from 'entities/model/bill.model'
import {
  useDeleteBillMutation,
  useSaveBillMutation,
} from 'entities/mutation/bills.mutation'
import { BILLS_QUERY_KEY, useBillsQuery } from 'entities/query/bills.query'
import { DASHBOARD_SUMMARY_QUERY_KEY } from 'entities/query/dashboard.query'
import { useResetQuery, useSyncQuery } from 'shared/query'

export function useBillsState(params: BillQueryParams = {}) {
  const { bills, total, isLoading, error } = useBillsQuery(params)
  const queryKey = [
    BILLS_QUERY_KEY,
    params.status ?? '',
    params.tenantId ?? '',
    params.roomId ?? '',
    params.search ?? '',
    params.month ?? '',
    params.fromDate ?? '',
    params.toDate ?? '',
    params.offset ?? 0,
    params.limit ?? 50,
  ]
  const syncBills = useSyncQuery<BillListResponse>(queryKey)
  const resetBills = useResetQuery([BILLS_QUERY_KEY])
  const resetDashboard = useResetQuery([DASHBOARD_SUMMARY_QUERY_KEY])

  const saveMutation = useSaveBillMutation({
    onSuccess: (saved) => {
      syncBills((prev) => {
        if (!prev) {
          return { items: [saved], total: 1 }
        }
        const exists = prev.items.some((b) => b.id === saved.id)
        const items = exists
          ? prev.items.map((b) => (b.id === saved.id ? saved : b))
          : [saved, ...prev.items]
        return { items, total: exists ? prev.total : prev.total + 1 }
      })
      resetDashboard()
    },
  })

  const deleteMutation = useDeleteBillMutation({
    onSuccess: () => {
      resetBills()
      resetDashboard()
    },
  })

  return {
    bills,
    total,
    isLoading,
    error,
    isSaving: saveMutation.isPending,
    isDeleting: deleteMutation.isPending,
    saveBill: (payload: CreateBillPayload) => saveMutation.mutateAsync(payload),
    deleteBill: (id: string) => deleteMutation.mutateAsync(id),
  }
}
