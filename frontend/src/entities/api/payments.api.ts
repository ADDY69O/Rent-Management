import type {
  CreatePaymentPayload,
  Payment,
  PaymentListResponse,
} from 'entities/model/payment.model'
import { httpClient } from 'shared/api/httpClient'

export const paymentsApi = {
  async listByBill(billId: string): Promise<PaymentListResponse> {
    const res = await httpClient.get<PaymentListResponse>('/payments', {
      params: { billId, limit: 50 },
    })
    return res.data
  },

  async create(payload: CreatePaymentPayload): Promise<Payment> {
    const res = await httpClient.post<Payment>('/payments', payload)
    return res.data
  },

  async remove(id: string): Promise<void> {
    await httpClient.delete(`/payments/${id}`)
  },
}
