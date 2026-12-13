import { RoomStatus } from '../enums/room-status.enum';

export class RoomResponseDto {
  id: string;
  roomNumber: string;
  floor: string;
  baseRent: number;
  electricityRatePerUnit: number;
  status: RoomStatus;
  currentTenantId: string | null;
  notes: string;
}

export class RoomListResponseDto {
  items: RoomResponseDto[];
  total: number;
}
