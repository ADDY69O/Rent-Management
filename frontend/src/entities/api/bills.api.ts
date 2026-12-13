import type {
  BillListResponse,
  BillPrefill,
  BillQueryParams,
  CreateBillPayload,
  RentBill,
} from 'entities/model/bill.model'
import { httpClient } from 'shared/api/httpClient'

export const billsApi = {
  async list(params: BillQueryParams = {}): Promise<BillListResponse> {
    const res = await httpClient.get<BillListResponse>('/bills', { params })
    return res.data
  },

  async getById(id: string): Promise<RentBill> {
    const res = await httpClient.get<RentBill>(`/bills/${id}`)
    return res.data
  },

  async getPrefill(tenantId: string): Promise<BillPrefill> {
    const res = await httpClient.get<BillPrefill>(`/bills/prefill/${tenantId}`)
    return res.data
  },

  async create(payload: CreateBillPayload): Promise<RentBill> {
    const res = await httpClient.post<RentBill>('/bills', payload)
    return res.data
  },

  async update(options: {
    id: string
    payload: Partial<CreateBillPayload>
  }): Promise<RentBill> {
    const res = await httpClient.patch<RentBill>(
      `/bills/${options.id}`,
      options.payload,
    )
    return res.data
  },

  async remove(id: string): Promise<void> {
    await httpClient.delete(`/bills/${id}`)
  },
}
