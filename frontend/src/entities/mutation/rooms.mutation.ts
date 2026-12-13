import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { roomsApi } from 'entities/api/rooms.api'
import type { CreateRoomPayload, Room } from 'entities/model/room.model'

export function useSaveRoomMutation(
  options: UseMutationOptions<Room, Error, CreateRoomPayload> = {},
) {
  return useMutation({
    mutationFn: (payload) => {
      const { id, ...cleanPayload } = payload
      if (id) {
        return roomsApi.update({ id, payload: cleanPayload })
      }
      return roomsApi.create(cleanPayload)
    },
    ...options,
  })
}

export function useDeleteRoomMutation(
  options: UseMutationOptions<void, Error, string> = {},
) {
  return useMutation({
    mutationFn: (id) => {
      if (!id) {
        return Promise.resolve()
      }
      return roomsApi.remove(id)
    },
    ...options,
  })
}
