import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { Types } from 'mongoose';
import { ApiErrorCode } from '../common/errors/api-error.enum';
import { apiError } from '../common/errors/api-errors';
import { RoomsService } from '../rooms/rooms.service';
import { TenantsService } from '../tenants/tenants.service';
import { BillsRepository } from './bills.repository';
import { BillQueryDto } from './dto/bill-query.dto';
import {
  BillListResponseDto,
  BillPrefillDto,
  BillResponseDto,
} from './dto/bill-response.dto';
import { CreateBillDto } from './dto/create-bill.dto';
import { UpdateBillDto } from './dto/update-bill.dto';
import { BillErrorCode } from './enums/bill-error.enum';
import { BillStatus } from './enums/bill-status.enum';
import { billApiError } from './errors/bill-api-errors';
import { RentBillDocument } from './schemas/rent-bill.schema';

@Injectable()
export class BillsService {
  constructor(
    private readonly billsRepository: BillsRepository,
    private readonly tenantsService: TenantsService,
    private readonly roomsService: RoomsService,
  ) {}

  async findAll(query: BillQueryDto): Promise<BillListResponseDto> {
    const { items, total } = await this.billsRepository.findAll(query);
    const enriched = await this.enrichBills(items);
    return { items: enriched, total };
  }

  async findById(id: string): Promise<BillResponseDto> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const bill = await this.billsRepository.findById(id);
    if (!bill) {
      billApiError(BillErrorCode.BILL_NOT_FOUND);
    }
    const [enriched] = await this.enrichBills([bill]);
    return enriched;
  }

  async findByShareToken(shareToken: string): Promise<BillResponseDto> {
    const bill = await this.billsRepository.findByShareToken(shareToken);
    if (!bill) {
      billApiError(BillErrorCode.BILL_NOT_FOUND);
    }
    const [enriched] = await this.enrichBills([bill]);
    return enriched;
  }

  async getPrefillForTenant(tenantId: string): Promise<BillPrefillDto> {
    const tenant = await this.tenantsService.findById(tenantId);
    const latestBill = await this.billsRepository.findLatestByTenantId(tenantId);

    const periodEnd = new Date();
    const periodStart = latestBill
      ? new Date(latestBill.billingPeriodEnd)
      : new Date(tenant.moveInDate);

    return {
      tenantId: tenant.id,
      tenantName: tenant.name,
      roomId: tenant.roomId,
      roomNumber: tenant.roomNumber ?? '',
      baseRent: tenant.monthlyRent,
      ratePerUnit: tenant.electricityRatePerUnit,
      prevMeterReading: latestBill
        ? latestBill.currMeterReading
        : tenant.lastMeterReading,
      prevMeterPhotoUrl: latestBill
        ? latestBill.currMeterPhotoUrl
        : tenant.lastMeterPhotoUrl,
      previousBalance: latestBill ? latestBill.remainingBalance : 0,
      suggestedPeriodStart: periodStart.toISOString().slice(0, 10),
      suggestedPeriodEnd: periodEnd.toISOString().slice(0, 10),
    };
  }

  async create(dto: CreateBillDto): Promise<BillResponseDto> {
    const tenant = await this.tenantsService.findById(dto.tenantId);
    const latestBill = await this.billsRepository.findLatestByTenantId(
      dto.tenantId,
    );

    const baseRent = dto.baseRent ?? tenant.monthlyRent;
    const ratePerUnit = dto.ratePerUnit ?? tenant.electricityRatePerUnit;
    const prevMeterReading =
      dto.prevMeterReading ??
      (latestBill ? latestBill.currMeterReading : tenant.lastMeterReading);
    const prevMeterPhotoUrl =
      dto.prevMeterPhotoUrl ??
      (latestBill ? latestBill.currMeterPhotoUrl : tenant.lastMeterPhotoUrl);
    const previousBalance =
      dto.previousBalance ?? (latestBill ? latestBill.remainingBalance : 0);
    const isMeterReset = dto.isMeterReset ?? false;

    const unitsConsumed = this.computeUnits(
      prevMeterReading,
      dto.currMeterReading,
      isMeterReset,
    );
    const electricityCharge = Math.round(unitsConsumed * ratePerUnit * 100) / 100;
    const extraCharges = dto.extraCharges ?? [];
    const extraTotal = extraCharges.reduce((sum, item) => sum + item.amount, 0);
    const totalPayable =
      Math.round((baseRent + electricityCharge + previousBalance + extraTotal) * 100) /
      100;

    const status = this.resolveStatus(totalPayable, 0);
    const billNumber = this.generateBillNumber(
      tenant.roomNumber ?? 'RM',
      new Date(dto.billingPeriodEnd),
    );
    const shareToken = crypto.randomBytes(16).toString('hex');

    const created = await this.billsRepository.create({
      billNumber,
      roomId: new Types.ObjectId(tenant.roomId),
      tenantId: new Types.ObjectId(tenant.id),
      billingPeriodStart: new Date(dto.billingPeriodStart),
      billingPeriodEnd: new Date(dto.billingPeriodEnd),
      baseRent,
      prevMeterReading,
      prevMeterPhotoUrl,
      currMeterReading: dto.currMeterReading,
      currMeterPhotoUrl: dto.currMeterPhotoUrl ?? '',
      isMeterReset,
      unitsConsumed,
      ratePerUnit,
      electricityCharge,
      previousBalance,
      extraCharges,
      totalPayable,
      paidAmount: 0,
      remainingBalance: totalPayable,
      status,
      shareToken,
      notes: dto.notes ?? '',
    });

    await this.tenantsService.updateMeterSnapshot({
      tenantId: tenant.id,
      reading: dto.currMeterReading,
      photoUrl: dto.currMeterPhotoUrl ?? prevMeterPhotoUrl,
    });

    const [enriched] = await this.enrichBills([created]);
    return enriched;
  }

  async update(id: string, dto: UpdateBillDto): Promise<BillResponseDto> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const bill = await this.billsRepository.findById(id);
    if (!bill) {
      billApiError(BillErrorCode.BILL_NOT_FOUND);
    }

    if (dto.billingPeriodStart) {
      bill.billingPeriodStart = new Date(dto.billingPeriodStart);
    }
    if (dto.billingPeriodEnd) {
      bill.billingPeriodEnd = new Date(dto.billingPeriodEnd);
    }
    if (dto.baseRent !== undefined) bill.baseRent = dto.baseRent;
    if (dto.prevMeterReading !== undefined) {
      bill.prevMeterReading = dto.prevMeterReading;
    }
    if (dto.prevMeterPhotoUrl !== undefined) {
      bill.prevMeterPhotoUrl = dto.prevMeterPhotoUrl;
    }
    if (dto.currMeterReading !== undefined) {
      bill.currMeterReading = dto.currMeterReading;
    }
    if (dto.currMeterPhotoUrl !== undefined) {
      bill.currMeterPhotoUrl = dto.currMeterPhotoUrl;
    }
    if (dto.isMeterReset !== undefined) bill.isMeterReset = dto.isMeterReset;
    if (dto.ratePerUnit !== undefined) bill.ratePerUnit = dto.ratePerUnit;
    if (dto.previousBalance !== undefined) {
      bill.previousBalance = dto.previousBalance;
    }
    if (dto.extraCharges !== undefined) bill.extraCharges = dto.extraCharges;
    if (dto.notes !== undefined) bill.notes = dto.notes;

    bill.unitsConsumed = this.computeUnits(
      bill.prevMeterReading,
      bill.currMeterReading,
      bill.isMeterReset,
    );
    bill.electricityCharge =
      Math.round(bill.unitsConsumed * bill.ratePerUnit * 100) / 100;
    const extraTotal = bill.extraCharges.reduce(
      (sum, item) => sum + item.amount,
      0,
    );
    bill.totalPayable =
      Math.round(
        (bill.baseRent +
          bill.electricityCharge +
          bill.previousBalance +
          extraTotal) *
          100,
      ) / 100;
    bill.remainingBalance =
      Math.round((bill.totalPayable - bill.paidAmount) * 100) / 100;
    bill.status = this.resolveStatus(bill.totalPayable, bill.paidAmount);

    const saved = await this.billsRepository.saveDocument(bill);
    const [enriched] = await this.enrichBills([saved]);
    return enriched;
  }

  async applyPaymentAmount(
    billId: string,
    deltaAmount: number,
  ): Promise<BillResponseDto> {
    if (!Types.ObjectId.isValid(billId)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const bill = await this.billsRepository.findById(billId);
    if (!bill) {
      billApiError(BillErrorCode.BILL_NOT_FOUND);
    }
    bill.paidAmount = Math.max(
      0,
      Math.round((bill.paidAmount + deltaAmount) * 100) / 100,
    );
    bill.remainingBalance =
      Math.round((bill.totalPayable - bill.paidAmount) * 100) / 100;
    bill.status = this.resolveStatus(bill.totalPayable, bill.paidAmount);

    const saved = await this.billsRepository.saveDocument(bill);
    const [enriched] = await this.enrichBills([saved]);
    return enriched;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const bill = await this.billsRepository.findById(id);
    if (!bill) {
      billApiError(BillErrorCode.BILL_NOT_FOUND);
    }
    if (bill.paidAmount > 0) {
      billApiError(BillErrorCode.CANNOT_DELETE_PAID_BILL);
    }
    await this.billsRepository.deleteById(id);
  }

  async findRecentBilledTenantIds(
    tenantIds: string[],
    since: Date,
  ): Promise<Set<string>> {
    const bills = await this.billsRepository.findByTenantIdsAfterDate(
      tenantIds,
      since,
    );
    return new Set(bills.map((b) => b.tenantId.toString()));
  }

  async findOverdueUnpaidBills(cutoffDate: Date): Promise<BillResponseDto[]> {
    const bills = await this.billsRepository.findOverdueUnpaidBills(cutoffDate);
    return this.enrichBills(bills);
  }

  async getAggregateStats(): Promise<{
    totalBilled: number;
    totalCollected: number;
    totalPending: number;
    unpaidCount: number;
  }> {
    return this.billsRepository.getAggregateStats();
  }

  private computeUnits(
    prevReading: number,
    currReading: number,
    isMeterReset: boolean,
  ): number {
    if (!isMeterReset && currReading < prevReading) {
      billApiError(BillErrorCode.INVALID_METER_READING);
    }
    return isMeterReset
      ? currReading
      : Math.round((currReading - prevReading) * 100) / 100;
  }

  private resolveStatus(totalPayable: number, paidAmount: number): BillStatus {
    if (paidAmount >= totalPayable) {
      return BillStatus.PAID;
    }
    if (paidAmount > 0) {
      return BillStatus.PARTIAL;
    }
    return BillStatus.UNPAID;
  }

  private generateBillNumber(roomNumber: string, periodEnd: Date): string {
    const ym = `${periodEnd.getFullYear()}${String(periodEnd.getMonth() + 1).padStart(2, '0')}`;
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `BILL-${ym}-${roomNumber}-${suffix}`;
  }

  private async enrichBills(
    bills: RentBillDocument[],
  ): Promise<BillResponseDto[]> {
    if (bills.length === 0) {
      return [];
    }
    const roomIds = Array.from(new Set(bills.map((b) => b.roomId.toString())));
    const tenantIds = Array.from(
      new Set(bills.map((b) => b.tenantId.toString())),
    );
    const [roomsMap, tenantsMap] = await Promise.all([
      this.roomsService.findByIdsMap(roomIds),
      this.tenantsService.findByIdsMap(tenantIds),
    ]);

    return bills.map((doc) => {
      const room = roomsMap.get(doc.roomId.toString());
      const tenant = tenantsMap.get(doc.tenantId.toString());
      return {
        id: doc._id.toString(),
        billNumber: doc.billNumber,
        roomId: doc.roomId.toString(),
        roomNumber: room?.roomNumber,
        tenantId: doc.tenantId.toString(),
        tenantName: tenant?.name,
        tenantPhone: tenant?.phone,
        billingPeriodStart: doc.billingPeriodStart.toISOString(),
        billingPeriodEnd: doc.billingPeriodEnd.toISOString(),
        baseRent: doc.baseRent,
        prevMeterReading: doc.prevMeterReading,
        prevMeterPhotoUrl: doc.prevMeterPhotoUrl,
        currMeterReading: doc.currMeterReading,
        currMeterPhotoUrl: doc.currMeterPhotoUrl,
        isMeterReset: doc.isMeterReset,
        unitsConsumed: doc.unitsConsumed,
        ratePerUnit: doc.ratePerUnit,
        electricityCharge: doc.electricityCharge,
        previousBalance: doc.previousBalance,
        extraCharges: doc.extraCharges.map((c) => ({
          label: c.label,
          amount: c.amount,
        })),
        totalPayable: doc.totalPayable,
        paidAmount: doc.paidAmount,
        remainingBalance: doc.remainingBalance,
        status: doc.status,
        shareToken: doc.shareToken,
        notes: doc.notes,
        createdAt:
          (doc as unknown as { createdAt?: Date }).createdAt?.toISOString() ??
          new Date().toISOString(),
      };
    });
  }
}
