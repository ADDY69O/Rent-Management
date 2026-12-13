import { useQuery } from '@tanstack/react-query'
import { paymentsApi } from 'entities/api/payments.api'

export const PAYMENTS_QUERY_KEY = 'PAYMENTS'

export function usePaymentsByBillQuery(billId: string | undefined) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [PAYMENTS_QUERY_KEY, billId ?? ''],
    queryFn: () => paymentsApi.listByBill(billId ?? ''),
    enabled: Boolean(billId),
  })

  return {
    payments: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
    refetch,
  }
}
