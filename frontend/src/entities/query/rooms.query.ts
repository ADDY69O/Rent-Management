import { useQuery } from '@tanstack/react-query'
import { roomsApi } from 'entities/api/rooms.api'
import type { RoomQueryParams } from 'entities/model/room.model'

export const ROOMS_QUERY_KEY = 'ROOMS'

export function useRoomsQuery(params: RoomQueryParams = {}) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [ROOMS_QUERY_KEY, params.status ?? '', params.search ?? '', params.offset ?? 0, params.limit ?? 50],
    queryFn: () => roomsApi.list({ limit: 50, ...params }),
  })

  return {
    rooms: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
    refetch,
  }
}
