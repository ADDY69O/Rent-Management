import { yupResolver } from '@hookform/resolvers/yup'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import type { AdminProfile } from 'entities/model/auth.model'
import {
  useLoginMutation,
  useRegisterAdminMutation,
} from 'entities/mutation/auth.mutation'
import {
  ADMIN_PROFILE_QUERY_KEY,
  SETUP_STATUS_QUERY_KEY,
  useSetupStatusQuery,
} from 'entities/query/auth.query'
import {
  loginFormSchema,
  registerAdminFormSchema,
} from 'entities/schema/auth.schema'
import { useFeaturesTranslation } from 'features/locale'
import {
  AUTH_TOKEN_STORAGE_KEY,
  extractApiErrorMessage,
} from 'shared/api/httpClient'
import { Button, Card, Input, Spinner } from 'shared/components'
import { useResetQuery, useSyncQuery } from 'shared/query'
import { authScreenStyles } from './styles'

interface AuthFormValues {
  name?: string
  email: string
  password: string
}

export function AuthScreen() {
  const { t } = useFeaturesTranslation()
  const { hasAdmin, isLoading } = useSetupStatusQuery()
  const [errorMsg, setErrorMsg] = useState('')
  const syncProfile = useSyncQuery<AdminProfile>([ADMIN_PROFILE_QUERY_KEY])
  const resetSetup = useResetQuery([SETUP_STATUS_QUERY_KEY])

  const loginMutation = useLoginMutation({
    onSuccess: (data) => {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.accessToken)
      syncProfile(data.admin)
    },
    onError: (err) => setErrorMsg(extractApiErrorMessage(err)),
  })

  const registerMutation = useRegisterAdminMutation({
    onSuccess: (data) => {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.accessToken)
      resetSetup()
      syncProfile(data.admin)
    },
    onError: (err) => setErrorMsg(extractApiErrorMessage(err)),
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: yupResolver(
      hasAdmin ? loginFormSchema : registerAdminFormSchema,
    ) as never,
    defaultValues: { name: '', email: '', password: '' },
  })

  if (isLoading) {
    return <Spinner />
  }

  const onSubmit = (values: AuthFormValues) => {
    setErrorMsg('')
    if (hasAdmin) {
      loginMutation.mutate({ email: values.email, password: values.password })
    } else {
      registerMutation.mutate({
        name: values.name ?? 'Admin',
        email: values.email,
        password: values.password,
      })
    }
  }

  const isPending = loginMutation.isPending || registerMutation.isPending

  return (
    <div style={authScreenStyles.page}>
      <Card style={authScreenStyles.card}>
        <h1 style={authScreenStyles.title}>
          {hasAdmin ? t('authSignInTitle') : t('authSetupTitle')}
        </h1>
        <p style={authScreenStyles.subtitle}>
          {hasAdmin ? t('authSignInSubtitle') : t('authSetupSubtitle')}
        </p>

        <form
          onSubmit={(e) => {
            void handleSubmit(onSubmit)(e)
          }}
          style={authScreenStyles.form}
        >
          {!hasAdmin ? (
            <Input
              label={t('authNameLabel')}
              error={errors.name?.message}
              {...register('name')}
            />
          ) : null}

          <Input
            label={t('authEmailLabel')}
            type="email"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label={t('authPasswordLabel')}
            type="password"
            error={errors.password?.message}
            {...register('password')}
          />

          {errorMsg ? (
            <div style={authScreenStyles.errorBanner}>{errorMsg}</div>
          ) : null}

          <Button type="submit" disabled={isPending} fullWidth>
            {hasAdmin ? t('authSignInButton') : t('authCreateButton')}
          </Button>
        </form>

        <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '13px' }}>
          <Link to="/tenant" style={{ fontWeight: 600 }}>
            {t('authTenantLink')}
          </Link>
        </div>
      </Card>
    </div>
  )
}
