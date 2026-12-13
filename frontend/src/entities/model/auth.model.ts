export interface AdminProfile {
  id: string
  email: string
  name: string
}

export interface AuthResponse {
  accessToken: string
  admin: AdminProfile
}

export interface SetupStatus {
  hasAdmin: boolean
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterAdminPayload {
  name: string
  email: string
  password: string
}
