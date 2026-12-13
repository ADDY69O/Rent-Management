import { BillResponseDto } from '../../bills/dto/bill-response.dto';
import { PaymentResponseDto } from '../../payments/dto/payment-response.dto';
import { SettingsResponseDto } from '../../settings/dto/settings-response.dto';

export class PublicReceiptResponseDto {
  bill: BillResponseDto;
  settings: SettingsResponseDto;
  payments: PaymentResponseDto[];
  pastBills: Array<{
    id: string;
    billNumber: string;
    billingPeriodStart: string;
    billingPeriodEnd: string;
    totalPayable: number;
    remainingBalance: number;
    status: string;
    shareToken: string;
  }>;
}
