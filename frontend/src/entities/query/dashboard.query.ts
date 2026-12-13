import { useQuery } from '@tanstack/react-query'
import { dashboardApi, publicApi } from 'entities/api/dashboard.api'

export const DASHBOARD_SUMMARY_QUERY_KEY = 'DASHBOARD_SUMMARY'
export const PUBLIC_RECEIPT_QUERY_KEY = 'PUBLIC_RECEIPT'

export function useDashboardSummaryQuery() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [DASHBOARD_SUMMARY_QUERY_KEY],
    queryFn: dashboardApi.getSummary,
  })

  return {
    summary: data,
    isLoading,
    error,
    refetch,
  }
}

export function usePublicReceiptQuery(shareToken: string | undefined) {
  const { data, isLoading, error } = useQuery({
    queryKey: [PUBLIC_RECEIPT_QUERY_KEY, shareToken ?? ''],
    queryFn: () => publicApi.getReceiptByToken(shareToken ?? ''),
    enabled: Boolean(shareToken),
    retry: false,
  })

  return {
    receipt: data,
    isLoading,
    error,
  }
}
