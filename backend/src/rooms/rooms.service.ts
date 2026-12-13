import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { ApiErrorCode } from '../common/errors/api-error.enum';
import { apiError } from '../common/errors/api-errors';
import { CreateRoomDto } from './dto/create-room.dto';
import { RoomQueryDto } from './dto/room-query.dto';
import { RoomListResponseDto, RoomResponseDto } from './dto/room-response.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { RoomErrorCode } from './enums/room-error.enum';
import { RoomStatus } from './enums/room-status.enum';
import { roomApiError } from './errors/room-api-errors';
import { RoomsRepository } from './rooms.repository';
import { RoomDocument } from './schemas/room.schema';

@Injectable()
export class RoomsService {
  constructor(private readonly roomsRepository: RoomsRepository) {}

  async findAll(query: RoomQueryDto): Promise<RoomListResponseDto> {
    const { items, total } = await this.roomsRepository.findAll(query);
    return {
      items: items.map((item) => this.toDto(item)),
      total,
    };
  }

  async findById(id: string): Promise<RoomResponseDto> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const room = await this.roomsRepository.findById(id);
    if (!room) {
      roomApiError(RoomErrorCode.ROOM_NOT_FOUND);
    }
    return this.toDto(room);
  }

  async findByIdsMap(ids: string[]): Promise<Map<string, RoomResponseDto>> {
    const rooms = await this.roomsRepository.findByIds(ids);
    const map = new Map<string, RoomResponseDto>();
    for (const room of rooms) {
      const dto = this.toDto(room);
      map.set(dto.id, dto);
    }
    return map;
  }

  async create(dto: CreateRoomDto): Promise<RoomResponseDto> {
    const existing = await this.roomsRepository.findByRoomNumber(dto.roomNumber);
    if (existing) {
      roomApiError(RoomErrorCode.ROOM_NUMBER_EXISTS);
    }
    const created = await this.roomsRepository.create(dto);
    return this.toDto(created);
  }

  async update(id: string, dto: UpdateRoomDto): Promise<RoomResponseDto> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    if (dto.roomNumber) {
      const existing = await this.roomsRepository.findByRoomNumber(dto.roomNumber);
      if (existing && existing._id.toString() !== id) {
        roomApiError(RoomErrorCode.ROOM_NUMBER_EXISTS);
      }
    }
    const updated = await this.roomsRepository.updateById(id, dto);
    if (!updated) {
      roomApiError(RoomErrorCode.ROOM_NOT_FOUND);
    }
    return this.toDto(updated);
  }

  async setOccupancy(params: {
    roomId: string;
    status: RoomStatus;
    tenantId: string | null;
  }): Promise<RoomResponseDto> {
    const updated = await this.roomsRepository.setOccupancy(params);
    if (!updated) {
      roomApiError(RoomErrorCode.ROOM_NOT_FOUND);
    }
    return this.toDto(updated);
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const room = await this.roomsRepository.findById(id);
    if (!room) {
      roomApiError(RoomErrorCode.ROOM_NOT_FOUND);
    }
    if (room.status === RoomStatus.OCCUPIED) {
      roomApiError(RoomErrorCode.ROOM_OCCUPIED_CANNOT_DELETE);
    }
    await this.roomsRepository.deleteById(id);
  }

  async getRoomStats(): Promise<{ total: number; occupied: number; vacant: number }> {
    return this.roomsRepository.countByStatus();
  }

  private toDto(doc: RoomDocument): RoomResponseDto {
    return {
      id: doc._id.toString(),
      roomNumber: doc.roomNumber,
      floor: doc.floor,
      baseRent: doc.baseRent,
      electricityRatePerUnit: doc.electricityRatePerUnit,
      status: doc.status,
      currentTenantId: doc.currentTenantId
        ? doc.currentTenantId.toString()
        : null,
      notes: doc.notes,
    };
  }
}
