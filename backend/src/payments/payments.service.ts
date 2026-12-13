import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { BillsService } from '../bills/bills.service';
import { ApiErrorCode } from '../common/errors/api-error.enum';
import { apiError } from '../common/errors/api-errors';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentQueryDto } from './dto/payment-query.dto';
import {
  PaymentListResponseDto,
  PaymentResponseDto,
} from './dto/payment-response.dto';
import { PaymentErrorCode } from './enums/payment-error.enum';
import { paymentApiError } from './errors/payment-api-errors';
import { PaymentsRepository } from './payments.repository';
import { PaymentDocument } from './schemas/payment.schema';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly billsService: BillsService,
  ) {}

  async findAll(query: PaymentQueryDto): Promise<PaymentListResponseDto> {
    const { items, total } = await this.paymentsRepository.findAll(query);
    return {
      items: items.map((doc) => this.toDto(doc)),
      total,
    };
  }

  async findByBillId(billId: string): Promise<PaymentResponseDto[]> {
    const items = await this.paymentsRepository.findByBillId(billId);
    return items.map((doc) => this.toDto(doc));
  }

  async create(dto: CreatePaymentDto): Promise<PaymentResponseDto> {
    if (dto.amount <= 0) {
      paymentApiError(PaymentErrorCode.INVALID_PAYMENT_AMOUNT);
    }

    const bill = await this.billsService.findById(dto.billId);
    const created = await this.paymentsRepository.create({
      billId: new Types.ObjectId(bill.id),
      tenantId: new Types.ObjectId(bill.tenantId),
      amount: dto.amount,
      method: dto.method,
      referenceNote: dto.referenceNote ?? '',
      paidAt: dto.paidAt ? new Date(dto.paidAt) : new Date(),
    });

    await this.billsService.applyPaymentAmount(bill.id, dto.amount);
    return this.toDto(created);
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      apiError(ApiErrorCode.INVALID_ID);
    }
    const existing = await this.paymentsRepository.findById(id);
    if (!existing) {
      paymentApiError(PaymentErrorCode.PAYMENT_NOT_FOUND);
    }

    await this.paymentsRepository.deleteById(id);
    await this.billsService.applyPaymentAmount(
      existing.billId.toString(),
      -existing.amount,
    );
  }

  private toDto(doc: PaymentDocument): PaymentResponseDto {
    return {
      id: doc._id.toString(),
      billId: doc.billId.toString(),
      tenantId: doc.tenantId.toString(),
      amount: doc.amount,
      method: doc.method,
      referenceNote: doc.referenceNote,
      paidAt: doc.paidAt.toISOString(),
    };
  }
}
