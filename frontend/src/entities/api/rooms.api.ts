import type {
  CreateRoomPayload,
  Room,
  RoomListResponse,
  RoomQueryParams,
} from 'entities/model/room.model'
import { httpClient } from 'shared/api/httpClient'

export const roomsApi = {
  async list(params: RoomQueryParams = {}): Promise<RoomListResponse> {
    const res = await httpClient.get<RoomListResponse>('/rooms', { params })
    return res.data
  },

  async create(payload: CreateRoomPayload): Promise<Room> {
    const res = await httpClient.post<Room>('/rooms', payload)
    return res.data
  },

  async update(options: {
    id: string
    payload: Partial<CreateRoomPayload>
  }): Promise<Room> {
    const res = await httpClient.patch<Room>(
      `/rooms/${options.id}`,
      options.payload,
    )
    return res.data
  },

  async remove(id: string): Promise<void> {
    await httpClient.delete(`/rooms/${id}`)
  },
}
