export interface ReadingReminderItem {
  tenantId: string;
  tenantName: string;
  tenantPhone: string;
  roomNumber: string;
  billingDayOfMonth: number;
  lastMeterReading: number;
  monthlyRent: number;
  electricityRatePerUnit: number;
  isDueToday: boolean;
}

export interface ReminderTriggerResult {
  dueCount: number;
  overdueCount: number;
  emailSent: boolean;
  message: string;
}
