export interface Tenant {
  id: string
  name: string
  phone: string
  email: string
  roomId: string
  roomNumber?: string
  billingDayOfMonth: number
  monthlyRent: number
  electricityRatePerUnit: number
  securityDeposit: number
  moveInDate: string
  moveOutDate: string | null
  isActive: boolean
  lastMeterReading: number
  lastMeterPhotoUrl: string
  kycDocumentUrl: string
  notes: string
}

export interface TenantListResponse {
  items: Tenant[]
  total: number
}

export interface CreateTenantPayload {
  id?: string
  name: string
  phone: string
  email?: string
  roomId: string
  billingDayOfMonth: number
  monthlyRent?: number
  electricityRatePerUnit?: number
  securityDeposit?: number
  moveInDate: string
  initialMeterReading?: number
  initialMeterPhotoUrl?: string
  kycDocumentUrl?: string
  notes?: string
}

export interface TenantQueryParams {
  isActive?: boolean
  roomId?: string
  search?: string
  offset?: number
  limit?: number
}
