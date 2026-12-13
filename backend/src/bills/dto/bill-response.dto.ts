import { BillStatus } from '../enums/bill-status.enum';
import { ExtraChargeDto } from './extra-charge.dto';

export class BillResponseDto {
  id: string;
  billNumber: string;
  roomId: string;
  roomNumber?: string;
  tenantId: string;
  tenantName?: string;
  tenantPhone?: string;
  billingPeriodStart: string;
  billingPeriodEnd: string;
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
  extraCharges: ExtraChargeDto[];
  totalPayable: number;
  paidAmount: number;
  remainingBalance: number;
  status: BillStatus;
  shareToken: string;
  notes: string;
  createdAt: string;
}

export class BillListResponseDto {
  items: BillResponseDto[];
  total: number;
}

export class BillPrefillDto {
  tenantId: string;
  tenantName: string;
  roomId: string;
  roomNumber: string;
  baseRent: number;
  ratePerUnit: number;
  prevMeterReading: number;
  prevMeterPhotoUrl: string;
  previousBalance: number;
  suggestedPeriodStart: string;
  suggestedPeriodEnd: string;
}
