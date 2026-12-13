import type {
  CreateTenantPayload,
  Tenant,
  TenantListResponse,
  TenantQueryParams,
} from 'entities/model/tenant.model'
import { httpClient } from 'shared/api/httpClient'

export const tenantsApi = {
  async list(params: TenantQueryParams = {}): Promise<TenantListResponse> {
    const res = await httpClient.get<TenantListResponse>('/tenants', { params })
    return res.data
  },

  async create(payload: CreateTenantPayload): Promise<Tenant> {
    const res = await httpClient.post<Tenant>('/tenants', payload)
    return res.data
  },

  async update(options: {
    id: string
    payload: Partial<CreateTenantPayload>
  }): Promise<Tenant> {
    const res = await httpClient.patch<Tenant>(
      `/tenants/${options.id}`,
      options.payload,
    )
    return res.data
  },

  async moveOut(options: { id: string; moveOutDate?: string }): Promise<Tenant> {
    const res = await httpClient.post<Tenant>(
      `/tenants/${options.id}/move-out`,
      { moveOutDate: options.moveOutDate },
    )
    return res.data
  },
}
