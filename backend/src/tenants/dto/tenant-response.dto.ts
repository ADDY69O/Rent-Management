export class TenantResponseDto {
  id: string;
  name: string;
  phone: string;
  email: string;
  roomId: string;
  roomNumber?: string;
  billingDayOfMonth: number;
  monthlyRent: number;
  electricityRatePerUnit: number;
  securityDeposit: number;
  moveInDate: string;
  moveOutDate: string | null;
  isActive: boolean;
  lastMeterReading: number;
  lastMeterPhotoUrl: string;
  kycDocumentUrl: string;
  notes: string;
}

export class TenantListResponseDto {
  items: TenantResponseDto[];
  total: number;
}
