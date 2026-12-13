import { useQuery } from '@tanstack/react-query'
import { billsApi } from 'entities/api/bills.api'
import type { BillQueryParams } from 'entities/model/bill.model'

export const BILLS_QUERY_KEY = 'BILLS'
export const BILL_DETAIL_QUERY_KEY = 'BILL_DETAIL'
export const BILL_PREFILL_QUERY_KEY = 'BILL_PREFILL'

export function useBillsQuery(params: BillQueryParams = {}) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [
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
    ],
    queryFn: () => billsApi.list({ limit: 50, ...params }),
  })

  return {
    bills: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
    refetch,
  }
}

export function useBillDetailQuery(billId: string | undefined) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [BILL_DETAIL_QUERY_KEY, billId ?? ''],
    queryFn: () => billsApi.getById(billId ?? ''),
    enabled: Boolean(billId),
  })

  return {
    bill: data,
    isLoading,
    error,
    refetch,
  }
}

export function useBillPrefillQuery(tenantId: string | undefined) {
  const { data, isLoading, error } = useQuery({
    queryKey: [BILL_PREFILL_QUERY_KEY, tenantId ?? ''],
    queryFn: () => billsApi.getPrefill(tenantId ?? ''),
    enabled: Boolean(tenantId),
  })

  return {
    prefill: data,
    isLoading,
    error,
  }
}
