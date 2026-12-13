import type { RentBill } from './bill.model'
import type { Tenant } from './tenant.model'

export interface TenantOtpRequestPayload {
  identifier: string
}

export interface TenantOtpRequestResponse {
  sent: boolean
  channel: 'EMAIL' | 'DEV_CONSOLE'
  maskedTarget: string
  devOtp?: string
}

export interface TenantVerifyOtpPayload {
  identifier: string
  code: string
}

export interface TenantAuthResponse {
  accessToken: string
  tenant: {
    id: string
    name: string
    phone: string
    email: string
    roomNumber: string
  }
}

export interface TenantPortalDashboard {
  tenant: Tenant
  currencySymbol: string
  houseName: string
  houseAddress: string
  ownerName: string
  ownerPhone: string
  bills: RentBill[]
}
