import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { authApi } from 'entities/api/auth.api'
import type {
  AuthResponse,
  LoginPayload,
  RegisterAdminPayload,
} from 'entities/model/auth.model'

export function useLoginMutation(
  options: UseMutationOptions<AuthResponse, Error, LoginPayload> = {},
) {
  return useMutation({
    mutationFn: authApi.login,
    ...options,
  })
}

export function useRegisterAdminMutation(
  options: UseMutationOptions<AuthResponse, Error, RegisterAdminPayload> = {},
) {
  return useMutation({
    mutationFn: authApi.registerAdmin,
    ...options,
  })
}
