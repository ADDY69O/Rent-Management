import { PaymentMethod } from '../enums/payment-method.enum';

export class PaymentResponseDto {
  id: string;
  billId: string;
  tenantId: string;
  amount: number;
  method: PaymentMethod;
  referenceNote: string;
  paidAt: string;
}

export class PaymentListResponseDto {
  items: PaymentResponseDto[];
  total: number;
}
