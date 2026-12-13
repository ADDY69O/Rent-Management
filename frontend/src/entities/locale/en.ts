export const entitiesEnLocale = {
  statusPaid: 'Paid',
  statusPartial: 'Partial',
  statusUnpaid: 'Unpaid',
  statusOccupied: 'Occupied',
  statusVacant: 'Vacant',
  methodUpi: 'UPI',
  methodCash: 'Cash',
  methodBankTransfer: 'Bank Transfer',
} as const

export type EntitiesLocaleKey = keyof typeof entitiesEnLocale
