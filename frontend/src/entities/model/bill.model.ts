export const BILL_STATUS = {
  UNPAID: 'UNPAID',
  PARTIAL: 'PARTIAL',
  PAID: 'PAID',
} as const

export type BillStatusType = (typeof BILL_STATUS)[keyof typeof BILL_STATUS]

export interface ExtraChargeItem {
  label: string
  amount: number
}

export interface RentBill {
  id: string
  billNumber: string
  roomId: string
  roomNumber?: string
  tenantId: string
  tenantName?: string
  tenantPhone?: string
  billingPeriodStart: string
  billingPeriodEnd: string
  baseRent: number
  prevMeterReading: number
  prevMeterPhotoUrl: string
  currMeterReading: number
  currMeterPhotoUrl: string
  isMeterReset: boolean
  unitsConsumed: number
  ratePerUnit: number
  electricityCharge: number
  previousBalance: number
  extraCharges: ExtraChargeItem[]
  totalPayable: number
  paidAmount: number
  remainingBalance: number
  status: BillStatusType
  shareToken: string
  notes: string
  createdAt: string
}

export interface BillListResponse {
  items: RentBill[]
  total: number
}

export interface BillPrefill {
  tenantId: string
  tenantName: string
  roomId: string
  roomNumber: string
  baseRent: number
  ratePerUnit: number
  prevMeterReading: number
  prevMeterPhotoUrl: string
  previousBalance: number
  suggestedPeriodStart: string
  suggestedPeriodEnd: string
}

export interface CreateBillPayload {
  id?: string
  tenantId: string
  billingPeriodStart: string
  billingPeriodEnd: string
  baseRent: number
  prevMeterReading: number
  prevMeterPhotoUrl?: string
  currMeterReading: number
  currMeterPhotoUrl?: string
  isMeterReset?: boolean
  ratePerUnit: number
  previousBalance: number
  extraCharges?: ExtraChargeItem[]
  notes?: string
}

export interface BillQueryParams {
  status?: BillStatusType
  tenantId?: string
  roomId?: string
  search?: string
  month?: string
  fromDate?: string
  toDate?: string
  offset?: number
  limit?: number
}
