import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useRequestTenantOtpMutation,
  useVerifyTenantOtpMutation,
} from 'entities/mutation/tenant-portal.mutation'
import { TENANT_PORTAL_QUERY_KEY } from 'entities/query/tenant-portal.query'
import { useFeaturesTranslation } from 'features/locale'
import {
  TENANT_TOKEN_STORAGE_KEY,
  extractApiErrorMessage,
} from 'shared/api/httpClient'
import { Button, Card, Input } from 'shared/components'
import { useResetQuery } from 'shared/query'
import { tenantLoginScreenStyles } from './styles'

export function TenantLoginScreen({
  onAuthenticated,
}: {
  onAuthenticated: () => void
}) {
  const { t } = useFeaturesTranslation()
  const resetPortal = useResetQuery([TENANT_PORTAL_QUERY_KEY])

  const [identifier, setIdentifier] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [step, setStep] = useState<'REQUEST' | 'VERIFY'>('REQUEST')
  const [infoMsg, setInfoMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const requestMutation = useRequestTenantOtpMutation({
    onSuccess: (res) => {
      setStep('VERIFY')
      if (res.devOtp) {
        setInfoMsg(
          `Code sent to ${res.maskedTarget}. Dev OTP: ${res.devOtp}`,
        )
      } else {
        setInfoMsg(`Verification code sent to ${res.maskedTarget}.`)
      }
    },
    onError: (err) => setErrorMsg(extractApiErrorMessage(err)),
  })

  const verifyMutation = useVerifyTenantOtpMutation({
    onSuccess: (res) => {
      localStorage.setItem(TENANT_TOKEN_STORAGE_KEY, res.accessToken)
      resetPortal()
      onAuthenticated()
    },
    onError: (err) => setErrorMsg(extractApiErrorMessage(err)),
  })

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setInfoMsg('')
    requestMutation.mutate({ identifier })
  }

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    verifyMutation.mutate({ identifier, code: otpCode })
  }

  return (
    <div style={tenantLoginScreenStyles.page}>
      <Card style={tenantLoginScreenStyles.card}>
        <h1 style={tenantLoginScreenStyles.title}>{t('tenantAuthTitle')}</h1>
        <p style={tenantLoginScreenStyles.subtitle}>
          {t('tenantAuthSubtitle')}
        </p>

        {step === 'REQUEST' ? (
          <form
            onSubmit={handleRequestOtp}
            style={tenantLoginScreenStyles.form}
          >
            <Input
              label={t('tenantAuthIdentifierLabel')}
              placeholder={t('tenantAuthIdentifierPlaceholder')}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
            {errorMsg ? (
              <div style={tenantLoginScreenStyles.errorBanner}>{errorMsg}</div>
            ) : null}
            <Button
              type="submit"
              disabled={requestMutation.isPending || !identifier.trim()}
              fullWidth
            >
              {t('tenantAuthSendOtp')}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} style={tenantLoginScreenStyles.form}>
            {infoMsg ? (
              <div style={tenantLoginScreenStyles.infoBanner}>{infoMsg}</div>
            ) : null}
            <Input
              label={t('tenantAuthOtpLabel')}
              placeholder="123456"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              required
            />
            {errorMsg ? (
              <div style={tenantLoginScreenStyles.errorBanner}>{errorMsg}</div>
            ) : null}
            <Button
              type="submit"
              disabled={verifyMutation.isPending || otpCode.trim().length !== 6}
              fullWidth
            >
              {t('tenantAuthVerifyBtn')}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setStep('REQUEST')
                setOtpCode('')
                setErrorMsg('')
              }}
            >
              {t('tenantAuthBackStep')}
            </Button>
          </form>
        )}

        <div style={tenantLoginScreenStyles.footerLink}>
          <Link to="/">{t('tenantAuthAdminLink')}</Link>
        </div>
      </Card>
    </div>
  )
}
