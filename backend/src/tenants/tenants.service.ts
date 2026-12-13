import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { ApiErrorCode } from '../common/errors/api-error.enum';
import { apiError } from '../common/errors/api-errors';
import { RoomStatus } from '../rooms/enums/room-status.enum';
import { RoomsService } from '../rooms/rooms.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { MoveOutTenantDto } from './dto/move-out-tenant.dto';
import { TenantQueryDto } from './dto/tenant-query.dto';
import {
  TenantListResponseDto,
  TenantResponseDto,
} from './dto/tenant-response.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { TenantErrorCode } from './enums/tenant-error.enum';
import { tenantApiError } from './errors/tenant-api-errors';
import { TenantDocument } from './schemas/tenant.schema';
import { TenantsRepository } from './tenants.repository';

@Injectable()
export class TenantsService {
  constructor(
    private readonly tenantsRepository: TenantsRepository,
    private readonly roomsService: RoomsService,
  ) {}

  async findAll(query: TenantQueryDto): Promise<TenantListResponseDto> {
    const { items, total } = await this.tenantsRepository.findAll(query);
    const roomIds = Array.from(
      new Set(items.map((item) => item.roomId.toString())),
    );
    const roomsMap = await this.roomsService.findByIdsMap(roomIds);

    return {
      items: items.map((doc) =>
        this.toDto(doc, roomsMap.get(doc.roomId.toString())?.roomNumber),
      ),
      total,
    };
  }

  async findById(id: string): Promise<TenantResponseDto> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const tenant = await this.tenantsRepository.findById(id);
    if (!tenant) {
      tenantApiError(TenantErrorCode.TENANT_NOT_FOUND);
    }
    const room = await this.roomsService.findById(tenant.roomId.toString());
    return this.toDto(tenant, room.roomNumber);
  }

  async findByIdsMap(ids: string[]): Promise<Map<string, TenantResponseDto>> {
    const tenants = await this.tenantsRepository.findByIds(ids);
    const map = new Map<string, TenantResponseDto>();
    for (const tenant of tenants) {
      const dto = this.toDto(tenant);
      map.set(dto.id, dto);
    }
    return map;
  }

  async findActiveByBillingDays(days: number[]): Promise<TenantResponseDto[]> {
    const tenants = await this.tenantsRepository.findActiveByBillingDays(days);
    const roomIds = Array.from(
      new Set(tenants.map((t) => t.roomId.toString())),
    );
    const roomsMap = await this.roomsService.findByIdsMap(roomIds);
    return tenants.map((t) =>
      this.toDto(t, roomsMap.get(t.roomId.toString())?.roomNumber),
    );
  }

  async findAllActive(): Promise<TenantResponseDto[]> {
    const tenants = await this.tenantsRepository.findAllActive();
    const roomIds = Array.from(
      new Set(tenants.map((t) => t.roomId.toString())),
    );
    const roomsMap = await this.roomsService.findByIdsMap(roomIds);
    return tenants.map((t) =>
      this.toDto(t, roomsMap.get(t.roomId.toString())?.roomNumber),
    );
  }

  async findActiveByIdentifier(
    identifier: string,
  ): Promise<TenantResponseDto | null> {
    const tenant =
      await this.tenantsRepository.findActiveByIdentifier(identifier);
    if (!tenant) {
      return null;
    }
    const room = await this.roomsService.findById(tenant.roomId.toString());
    return this.toDto(tenant, room.roomNumber);
  }

  async create(dto: CreateTenantDto): Promise<TenantResponseDto> {
    const room = await this.roomsService.findById(dto.roomId);
    if (room.status === RoomStatus.OCCUPIED) {
      tenantApiError(TenantErrorCode.ROOM_ALREADY_OCCUPIED);
    }

    const created = await this.tenantsRepository.create({
      name: dto.name,
      phone: dto.phone,
      email: dto.email ?? '',
      roomId: new Types.ObjectId(dto.roomId),
      billingDayOfMonth: dto.billingDayOfMonth,
      monthlyRent: dto.monthlyRent ?? room.baseRent,
      electricityRatePerUnit:
        dto.electricityRatePerUnit ?? room.electricityRatePerUnit,
      securityDeposit: dto.securityDeposit ?? 0,
      moveInDate: new Date(dto.moveInDate),
      lastMeterReading: dto.initialMeterReading ?? 0,
      lastMeterPhotoUrl: dto.initialMeterPhotoUrl ?? '',
      kycDocumentUrl: dto.kycDocumentUrl ?? '',
      notes: dto.notes ?? '',
    });

    await this.roomsService.setOccupancy({
      roomId: room.id,
      status: RoomStatus.OCCUPIED,
      tenantId: created._id.toString(),
    });

    return this.toDto(created, room.roomNumber);
  }

  async update(id: string, dto: UpdateTenantDto): Promise<TenantResponseDto> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const updated = await this.tenantsRepository.updateById(id, dto);
    if (!updated) {
      tenantApiError(TenantErrorCode.TENANT_NOT_FOUND);
    }
    const room = await this.roomsService.findById(updated.roomId.toString());
    return this.toDto(updated, room.roomNumber);
  }

  async updateMeterSnapshot(params: {
    tenantId: string;
    reading: number;
    photoUrl: string;
  }): Promise<void> {
    await this.tenantsRepository.updateMeterSnapshot(params);
  }

  async moveOut(
    id: string,
    dto: MoveOutTenantDto,
  ): Promise<TenantResponseDto> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const existing = await this.tenantsRepository.findById(id);
    if (!existing) {
      tenantApiError(TenantErrorCode.TENANT_NOT_FOUND);
    }
    if (!existing.isActive) {
      tenantApiError(TenantErrorCode.TENANT_ALREADY_MOVED_OUT);
    }

    const moveOutDate = dto.moveOutDate
      ? new Date(dto.moveOutDate)
      : new Date();
    const updated = await this.tenantsRepository.markMovedOut(id, moveOutDate);
    if (!updated) {
      tenantApiError(TenantErrorCode.TENANT_NOT_FOUND);
    }

    await this.roomsService.setOccupancy({
      roomId: updated.roomId.toString(),
      status: RoomStatus.VACANT,
      tenantId: null,
    });

    const room = await this.roomsService.findById(updated.roomId.toString());
    return this.toDto(updated, room.roomNumber);
  }

  private toDto(doc: TenantDocument, roomNumber?: string): TenantResponseDto {
    return {
      id: doc._id.toString(),
      name: doc.name,
      phone: doc.phone,
      email: doc.email,
      roomId: doc.roomId.toString(),
      roomNumber,
      billingDayOfMonth: doc.billingDayOfMonth,
      monthlyRent: doc.monthlyRent,
      electricityRatePerUnit: doc.electricityRatePerUnit,
      securityDeposit: doc.securityDeposit,
      moveInDate: doc.moveInDate.toISOString(),
      moveOutDate: doc.moveOutDate ? doc.moveOutDate.toISOString() : null,
      isActive: doc.isActive,
      lastMeterReading: doc.lastMeterReading,
      lastMeterPhotoUrl: doc.lastMeterPhotoUrl,
      kycDocumentUrl: doc.kycDocumentUrl,
      notes: doc.notes,
    };
  }
}
