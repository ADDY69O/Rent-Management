export const PAYMENT_METHOD = {
  UPI: 'UPI',
  CASH: 'CASH',
  BANK_TRANSFER: 'BANK_TRANSFER',
} as const

export type PaymentMethodType =
  (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD]

export interface Payment {
  id: string
  billId: string
  tenantId: string
  amount: number
  method: PaymentMethodType
  referenceNote: string
  paidAt: string
}

export interface PaymentListResponse {
  items: Payment[]
  total: number
}

export interface CreatePaymentPayload {
  billId: string
  amount: number
  method: PaymentMethodType
  referenceNote?: string
  paidAt?: string
}
