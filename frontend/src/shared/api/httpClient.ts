import axios, { type AxiosError } from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api'

export const AUTH_TOKEN_STORAGE_KEY = 'rent_mgmt_access_token'
export const TENANT_TOKEN_STORAGE_KEY = 'rent_mgmt_tenant_token'

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
})

httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const tenantHttpClient = axios.create({
  baseURL: API_BASE_URL,
})

tenantHttpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TENANT_TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export interface ApiErrorPayload {
  errorCode?: string
  statusCode?: number
  message?: string
  action?: string
}

export function extractApiErrorMessage(error: unknown): string {
  const axiosErr = error as AxiosError<ApiErrorPayload>
  const data = axiosErr.response?.data
  if (data?.message) {
    return data.action ? `${data.message} ${data.action}` : data.message
  }
  if (axiosErr.message) {
    return axiosErr.message
  }
  return 'Something went wrong. Please try again.'
}
