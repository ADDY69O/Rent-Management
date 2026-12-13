import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TenantQueryDto } from './dto/tenant-query.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { Tenant, TenantDocument } from './schemas/tenant.schema';

@Injectable()
export class TenantsRepository {
  constructor(
    @InjectModel(Tenant.name)
    private readonly tenantModel: Model<TenantDocument>,
  ) {}

  async findAll(
    query: TenantQueryDto,
  ): Promise<{ items: TenantDocument[]; total: number }> {
    const filter: Record<string, unknown> = {};
    if (query.isActive !== undefined) {
      filter.isActive = query.isActive;
    }
    if (query.roomId && Types.ObjectId.isValid(query.roomId)) {
      filter.roomId = new Types.ObjectId(query.roomId);
    }
    if (query.search) {
      const regex = { $regex: query.search.trim(), $options: 'i' };
      filter.$or = [{ name: regex }, { phone: regex }, { email: regex }];
    }

    const [items, total] = await Promise.all([
      this.tenantModel
        .find(filter)
        .sort({ isActive: -1, createdAt: -1 })
        .skip(query.offset)
        .limit(query.limit)
        .exec(),
      this.tenantModel.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async findById(id: string): Promise<TenantDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.tenantModel.findById(id).exec();
  }

  async findByIds(ids: string[]): Promise<TenantDocument[]> {
    const validIds = ids.filter((id) => Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return [];
    }
    return this.tenantModel.find({ _id: { $in: validIds } }).exec();
  }

  async findActiveByBillingDays(days: number[]): Promise<TenantDocument[]> {
    return this.tenantModel
      .find({
        isActive: true,
        billingDayOfMonth: { $in: days },
      })
      .exec();
  }

  async findAllActive(): Promise<TenantDocument[]> {
    return this.tenantModel.find({ isActive: true }).exec();
  }

  async findActiveByIdentifier(identifier: string): Promise<TenantDocument | null> {
    const trimmed = identifier.trim();
    const digits = trimmed.replace(/\D/g, '');
    const normalizedPhone = digits.length >= 10 ? digits.slice(-10) : digits;

    return this.tenantModel
      .findOne({
        isActive: true,
        $or: [
          { email: trimmed.toLowerCase() },
          { phone: trimmed },
          ...(normalizedPhone ? [{ phone: { $regex: `${normalizedPhone}$` } }] : []),
        ],
      })
      .exec();
  }

  async create(data: {
    name: string;
    phone: string;
    email: string;
    roomId: Types.ObjectId;
    billingDayOfMonth: number;
    monthlyRent: number;
    electricityRatePerUnit: number;
    securityDeposit: number;
    moveInDate: Date;
    lastMeterReading: number;
    lastMeterPhotoUrl: string;
    kycDocumentUrl: string;
    notes: string;
  }): Promise<TenantDocument> {
    const created = new this.tenantModel(data);
    return created.save();
  }

  async updateById(
    id: string,
    dto: UpdateTenantDto,
  ): Promise<TenantDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.tenantModel.findByIdAndUpdate(id, dto, { new: true }).exec();
  }

  async updateMeterSnapshot(params: {
    tenantId: string;
    reading: number;
    photoUrl: string;
  }): Promise<TenantDocument | null> {
    if (!Types.ObjectId.isValid(params.tenantId)) {
      return null;
    }
    return this.tenantModel
      .findByIdAndUpdate(
        params.tenantId,
        {
          lastMeterReading: params.reading,
          lastMeterPhotoUrl: params.photoUrl,
        },
        { new: true },
      )
      .exec();
  }

  async markMovedOut(
    id: string,
    moveOutDate: Date,
  ): Promise<TenantDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.tenantModel
      .findByIdAndUpdate(
        id,
        { isActive: false, moveOutDate },
        { new: true },
      )
      .exec();
  }
}
