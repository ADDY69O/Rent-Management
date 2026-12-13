export interface PropertySettings {
  id: string
  houseName: string
  addressLine1: string
  addressLine2: string
  city: string
  pincode: string
  ownerName: string
  contactPhone: string
  globalQrImageUrl: string
  upiId: string
  reminderEmail: string
  overdueReminderDays: number
  currencySymbol: string
}

export type UpdateSettingsPayload = Partial<Omit<PropertySettings, 'id'>>
