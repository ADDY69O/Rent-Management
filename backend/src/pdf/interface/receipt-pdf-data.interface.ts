import { BillResponseDto } from '../../bills/dto/bill-response.dto';
import { PaymentResponseDto } from '../../payments/dto/payment-response.dto';
import { SettingsResponseDto } from '../../settings/dto/settings-response.dto';

export interface ReceiptPdfData {
  bill: BillResponseDto;
  settings: SettingsResponseDto;
  payments: PaymentResponseDto[];
}
