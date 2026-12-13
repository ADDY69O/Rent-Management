export const ROOM_STATUS = {
  VACANT: 'VACANT',
  OCCUPIED: 'OCCUPIED',
} as const

export type RoomStatusType = (typeof ROOM_STATUS)[keyof typeof ROOM_STATUS]

export interface Room {
  id: string
  roomNumber: string
  floor: string
  baseRent: number
  electricityRatePerUnit: number
  status: RoomStatusType
  currentTenantId: string | null
  notes: string
}

export interface RoomListResponse {
  items: Room[]
  total: number
}

export interface CreateRoomPayload {
  id?: string
  roomNumber: string
  floor?: string
  baseRent: number
  electricityRatePerUnit: number
  notes?: string
}

export interface RoomQueryParams {
  status?: RoomStatusType
  search?: string
  offset?: number
  limit?: number
}

export const defaultRoomFormValues: CreateRoomPayload = {
  roomNumber: '',
  floor: '',
  baseRent: 0,
  electricityRatePerUnit: 8,
  notes: '',
}
