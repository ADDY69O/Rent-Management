import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PaymentQueryDto } from './dto/payment-query.dto';
import { PaymentMethod } from './enums/payment-method.enum';
import { Payment, PaymentDocument } from './schemas/payment.schema';

@Injectable()
export class PaymentsRepository {
  constructor(
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,
  ) {}

  async findAll(
    query: PaymentQueryDto,
  ): Promise<{ items: PaymentDocument[]; total: number }> {
    const filter: Record<string, unknown> = {};
    if (query.billId && Types.ObjectId.isValid(query.billId)) {
      filter.billId = new Types.ObjectId(query.billId);
    }
    if (query.tenantId && Types.ObjectId.isValid(query.tenantId)) {
      filter.tenantId = new Types.ObjectId(query.tenantId);
    }

    const [items, total] = await Promise.all([
      this.paymentModel
        .find(filter)
        .sort({ paidAt: -1 })
        .skip(query.offset)
        .limit(query.limit)
        .exec(),
      this.paymentModel.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async findByBillId(billId: string): Promise<PaymentDocument[]> {
    if (!Types.ObjectId.isValid(billId)) {
      return [];
    }
    return this.paymentModel
      .find({ billId: new Types.ObjectId(billId) })
      .sort({ paidAt: -1 })
      .exec();
  }

  async findById(id: string): Promise<PaymentDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.paymentModel.findById(id).exec();
  }

  async create(data: {
    billId: Types.ObjectId;
    tenantId: Types.ObjectId;
    amount: number;
    method: PaymentMethod;
    referenceNote: string;
    paidAt: Date;
  }): Promise<PaymentDocument> {
    const created = new this.paymentModel(data);
    return created.save();
  }

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const res = await this.paymentModel.findByIdAndDelete(id).exec();
    return Boolean(res);
  }
}
