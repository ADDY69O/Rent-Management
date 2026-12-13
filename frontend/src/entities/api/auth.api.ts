import type {
  AdminProfile,
  AuthResponse,
  LoginPayload,
  RegisterAdminPayload,
  SetupStatus,
} from 'entities/model/auth.model'
import { httpClient } from 'shared/api/httpClient'

export const authApi = {
  async getSetupStatus(): Promise<SetupStatus> {
    const res = await httpClient.get<SetupStatus>('/auth/setup-status')
    return res.data
  },

  async registerAdmin(payload: RegisterAdminPayload): Promise<AuthResponse> {
    const res = await httpClient.post<AuthResponse>(
      '/auth/register-admin',
      payload,
    )
    return res.data
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await httpClient.post<AuthResponse>('/auth/login', payload)
    return res.data
  },

  async getProfile(): Promise<AdminProfile> {
    const res = await httpClient.get<AdminProfile>('/auth/me')
    return res.data
  },
}
