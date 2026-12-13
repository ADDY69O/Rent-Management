import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BillQueryDto } from './dto/bill-query.dto';
import { BillStatus } from './enums/bill-status.enum';
import {
  ExtraChargeItem,
  RentBill,
  RentBillDocument,
} from './schemas/rent-bill.schema';

@Injectable()
export class BillsRepository {
  constructor(
    @InjectModel(RentBill.name)
    private readonly billModel: Model<RentBillDocument>,
  ) {}

  async findAll(
    query: BillQueryDto,
  ): Promise<{ items: RentBillDocument[]; total: number }> {
    const filter: Record<string, unknown> = {};
    if (query.status) {
      filter.status = query.status;
    }
    if (query.tenantId && Types.ObjectId.isValid(query.tenantId)) {
      filter.tenantId = new Types.ObjectId(query.tenantId);
    }
    if (query.roomId && Types.ObjectId.isValid(query.roomId)) {
      filter.roomId = new Types.ObjectId(query.roomId);
    }
    if (query.search) {
      filter.billNumber = { $regex: query.search.trim(), $options: 'i' };
    }

    if (query.month) {
      const [yearStr, monthStr] = query.month.split('-');
      const year = Number(yearStr);
      const monthIndex = Number(monthStr) - 1;
      const start = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, monthIndex + 1, 0, 23, 59, 59, 999));
      filter.billingPeriodEnd = { $gte: start, $lte: end };
    } else if (query.fromDate || query.toDate) {
      const dateRange: Record<string, Date> = {};
      if (query.fromDate) {
        dateRange.$gte = new Date(`${query.fromDate.slice(0, 10)}T00:00:00.000Z`);
      }
      if (query.toDate) {
        dateRange.$lte = new Date(`${query.toDate.slice(0, 10)}T23:59:59.999Z`);
      }
      filter.billingPeriodEnd = dateRange;
    }

    const [items, total] = await Promise.all([
      this.billModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(query.offset)
        .limit(query.limit)
        .exec(),
      this.billModel.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async findById(id: string): Promise<RentBillDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.billModel.findById(id).exec();
  }

  async findByShareToken(shareToken: string): Promise<RentBillDocument | null> {
    return this.billModel.findOne({ shareToken }).exec();
  }

  async findLatestByTenantId(
    tenantId: string,
  ): Promise<RentBillDocument | null> {
    if (!Types.ObjectId.isValid(tenantId)) {
      return null;
    }
    return this.billModel
      .findOne({ tenantId: new Types.ObjectId(tenantId) })
      .sort({ billingPeriodEnd: -1, createdAt: -1 })
      .exec();
  }

  async findByTenantIdsAfterDate(
    tenantIds: string[],
    since: Date,
  ): Promise<RentBillDocument[]> {
    const validIds = tenantIds
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id) => new Types.ObjectId(id));
    if (validIds.length === 0) {
      return [];
    }
    return this.billModel
      .find({
        tenantId: { $in: validIds },
        billingPeriodEnd: { $gte: since },
      })
      .exec();
  }

  async findOverdueUnpaidBills(cutoffDate: Date): Promise<RentBillDocument[]> {
    return this.billModel
      .find({
        status: { $in: [BillStatus.UNPAID, BillStatus.PARTIAL] },
        createdAt: { $lte: cutoffDate },
      })
      .sort({ createdAt: 1 })
      .exec();
  }

  async create(data: {
    billNumber: string;
    roomId: Types.ObjectId;
    tenantId: Types.ObjectId;
    billingPeriodStart: Date;
    billingPeriodEnd: Date;
    baseRent: number;
    prevMeterReading: number;
    prevMeterPhotoUrl: string;
    currMeterReading: number;
    currMeterPhotoUrl: string;
    isMeterReset: boolean;
    unitsConsumed: number;
    ratePerUnit: number;
    electricityCharge: number;
    previousBalance: number;
    extraCharges: ExtraChargeItem[];
    totalPayable: number;
    paidAmount: number;
    remainingBalance: number;
    status: BillStatus;
    shareToken: string;
    notes: string;
  }): Promise<RentBillDocument> {
    const created = new this.billModel(data);
    return created.save();
  }

  async saveDocument(doc: RentBillDocument): Promise<RentBillDocument> {
    return doc.save();
  }

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const res = await this.billModel.findByIdAndDelete(id).exec();
    return Boolean(res);
  }

  async getAggregateStats(): Promise<{
    totalBilled: number;
    totalCollected: number;
    totalPending: number;
    unpaidCount: number;
  }> {
    const [agg] = await this.billModel
      .aggregate<{
        totalBilled: number;
        totalCollected: number;
        totalPending: number;
        unpaidCount: number;
      }>([
        {
          $group: {
            _id: null,
            totalBilled: { $sum: '$totalPayable' },
            totalCollected: { $sum: '$paidAmount' },
            totalPending: {
              $sum: {
                $cond: [{ $gt: ['$remainingBalance', 0] }, '$remainingBalance', 0],
              },
            },
            unpaidCount: {
              $sum: {
                $cond: [
                  { $in: ['$status', [BillStatus.UNPAID, BillStatus.PARTIAL]] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ])
      .exec();

    return (
      agg ?? {
        totalBilled: 0,
        totalCollected: 0,
        totalPending: 0,
        unpaidCount: 0,
      }
    );
  }
}
