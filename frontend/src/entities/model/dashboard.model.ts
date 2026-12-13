import type { RentBill } from './bill.model'
import type { Payment } from './payment.model'
import type { PropertySettings } from './settings.model'

export interface ReadingReminderItem {
  tenantId: string
  tenantName: string
  tenantPhone: string
  roomNumber: string
  billingDayOfMonth: number
  lastMeterReading: number
  monthlyRent: number
  electricityRatePerUnit: number
  isDueToday: boolean
}

export interface DashboardSummary {
  rooms: {
    total: number
    occupied: number
    vacant: number
  }
  billing: {
    totalBilled: number
    totalCollected: number
    totalPending: number
    unpaidCount: number
  }
  upcomingReadings: ReadingReminderItem[]
  recentUnpaidBills: RentBill[]
}

export interface ReminderTriggerResult {
  dueCount: number
  overdueCount: number
  emailSent: boolean
  message: string
}

export interface PublicReceiptResponse {
  bill: RentBill
  settings: PropertySettings
  payments: Payment[]
  pastBills: Array<{
    id: string
    billNumber: string
    billingPeriodStart: string
    billingPeriodEnd: string
    totalPayable: number
    remainingBalance: number
    status: string
    shareToken: string
  }>
}
