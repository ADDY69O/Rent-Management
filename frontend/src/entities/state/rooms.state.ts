import type {
  CreateRoomPayload,
  RoomListResponse,
  RoomQueryParams,
} from 'entities/model/room.model'
import {
  useDeleteRoomMutation,
  useSaveRoomMutation,
} from 'entities/mutation/rooms.mutation'
import { ROOMS_QUERY_KEY, useRoomsQuery } from 'entities/query/rooms.query'
import { useResetQuery, useSyncQuery } from 'shared/query'

export function useRoomsState(params: RoomQueryParams = {}) {
  const { rooms, total, isLoading, error } = useRoomsQuery(params)
  const queryKey = [
    ROOMS_QUERY_KEY,
    params.status ?? '',
    params.search ?? '',
    params.offset ?? 0,
    params.limit ?? 50,
  ]
  const syncRooms = useSyncQuery<RoomListResponse>(queryKey)
  const resetRooms = useResetQuery([ROOMS_QUERY_KEY])

  const saveMutation = useSaveRoomMutation({
    onSuccess: (saved) => {
      syncRooms((prev) => {
        if (!prev) {
          return { items: [saved], total: 1 }
        }
        const exists = prev.items.some((r) => r.id === saved.id)
        const items = exists
          ? prev.items.map((r) => (r.id === saved.id ? saved : r))
          : [saved, ...prev.items]
        return { items, total: exists ? prev.total : prev.total + 1 }
      })
    },
  })

  const deleteMutation = useDeleteRoomMutation({
    onSuccess: () => {
      resetRooms()
    },
  })

  return {
    rooms,
    total,
    isLoading,
    error,
    isSaving: saveMutation.isPending,
    isDeleting: deleteMutation.isPending,
    saveRoom: (payload: CreateRoomPayload) => saveMutation.mutateAsync(payload),
    deleteRoom: (id: string) => deleteMutation.mutateAsync(id),
  }
}
