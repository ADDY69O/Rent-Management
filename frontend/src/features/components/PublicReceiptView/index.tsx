import { Download, ExternalLink, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { publicApi } from 'entities/api/dashboard.api'
import { BILL_STATUS } from 'entities/model/bill.model'
import { usePublicReceiptQuery } from 'entities/query/dashboard.query'
import { useFeaturesTranslation } from 'features/locale'
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  EmptyState,
  ImageLightbox,
  Spinner,
} from 'shared/components'
import { TENANT_TOKEN_STORAGE_KEY } from 'shared/api/httpClient'
import { DATE_TIME_FORMAT, DateUtil } from 'shared/utils/date.util'
import { formatCurrency, resolveAssetUrl } from 'shared/utils/format.util'
import { publicReceiptViewStyles } from './styles'

export function PublicReceiptView() {
  const { shareToken } = useParams<{ shareToken: string }>()
  const { t } = useFeaturesTranslation()
  const { receipt, isLoading, error } = usePublicReceiptQuery(shareToken)
  const [lightboxImage, setLightboxImage] = useState<{
    src: string
    alt: string
  } | null>(null)
  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'dark',
  )

  const handleToggleTheme = () => {
    const next = isDark ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    setIsDark(!isDark)
  }

  if (isLoading) {
    return <Spinner />
  }

  if (error || !receipt) {
    return (
      <div style={publicReceiptViewStyles.page}>
        <div style={publicReceiptViewStyles.container}>
          <Card>
            <EmptyState
              title="Receipt not found"
              description="This share link may be invalid or expired."
            />
          </Card>
        </div>
      </div>
    )
  }

  const { bill, settings, payments, pastBills } = receipt
  const currency = settings.currencySymbol || 'Rs'
  const addressParts = [
    settings.addressLine1,
    settings.addressLine2,
    [settings.city, settings.pincode].filter(Boolean).join(' - '),
  ].filter(Boolean)

  const tone =
    bill.status === BILL_STATUS.PAID
      ? 'success'
      : bill.status === BILL_STATUS.PARTIAL
        ? 'warning'
        : 'error'

  const qrFullUrl = resolveAssetUrl(settings.globalQrImageUrl)
  const prevPhotoFullUrl = resolveAssetUrl(bill.prevMeterPhotoUrl)
  const currPhotoFullUrl = resolveAssetUrl(bill.currMeterPhotoUrl)
  const extraTotal = bill.extraCharges.reduce((s, c) => s + c.amount, 0)
  const isPaid = bill.status === BILL_STATUS.PAID || bill.remainingBalance <= 0
  const isTenantLoggedIn = Boolean(
    localStorage.getItem(TENANT_TOKEN_STORAGE_KEY),
  )

  return (
    <div style={publicReceiptViewStyles.page}>
      <div style={publicReceiptViewStyles.container}>
        {isTenantLoggedIn ? (
          <Breadcrumbs
            items={[
              { label: t('tenantPortalTitle'), to: '/tenant' },
              { label: bill.billNumber },
            ]}
          />
        ) : null}
        <Card>
          <div style={publicReceiptViewStyles.headerCard}>
            <div>
              <h1 style={publicReceiptViewStyles.houseName}>
                {settings.houseName}
              </h1>
              {addressParts.length > 0 ? (
                <p style={publicReceiptViewStyles.addressText}>
                  {addressParts.join(', ')}
                </p>
              ) : null}
              {settings.ownerName || settings.contactPhone ? (
                <p style={publicReceiptViewStyles.addressText}>
                  Owner: {settings.ownerName || '-'} ·{' '}
                  {settings.contactPhone || '-'}
                </p>
              ) : null}
            </div>

            <div style={publicReceiptViewStyles.rightMeta}>
              <Badge tone={tone}>{bill.status}</Badge>
              <strong style={{ fontSize: '14px' }}>{bill.billNumber}</strong>
            </div>
          </div>

          <div style={publicReceiptViewStyles.headerActions}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleToggleTheme}
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
              {isDark ? t('publicDayMode') : t('publicNightMode')}
            </Button>
            {qrFullUrl && !isPaid ? (
              <a href={qrFullUrl} target="_blank" rel="noreferrer">
                <Button type="button" variant="secondary" size="sm">
                  <ExternalLink size={14} />
                  {t('publicPayOpenQr')}
                </Button>
              </a>
            ) : null}
            <a
              href={publicApi.getPdfDownloadUrl(bill.shareToken)}
              target="_blank"
              rel="noreferrer"
            >
              <Button type="button" size="sm">
                <Download size={14} />
                {t('billDownloadPdf')}
              </Button>
            </a>
          </div>
        </Card>

        <Card title={`${t('publicReceiptTitle')} · Room ${bill.roomNumber ?? '-'}`}>
          <div style={publicReceiptViewStyles.row}>
            <span>Tenant</span>
            <strong>{bill.tenantName}</strong>
          </div>
          {bill.tenantPhone ? (
            <div style={publicReceiptViewStyles.row}>
              <span>{t('publicTenantPhone')}</span>
              <strong>{bill.tenantPhone}</strong>
            </div>
          ) : null}
          <div style={publicReceiptViewStyles.row}>
            <span>Billing Period</span>
            <strong>
              {DateUtil.format(
                bill.billingPeriodStart,
                DATE_TIME_FORMAT.LONG_DATE,
              )}{' '}
              to{' '}
              {DateUtil.format(
                bill.billingPeriodEnd,
                DATE_TIME_FORMAT.LONG_DATE,
              )}
            </strong>
          </div>
          <div style={publicReceiptViewStyles.row}>
            <span>{t('createBillBaseRent')}</span>
            <strong>{formatCurrency(bill.baseRent, currency)}</strong>
          </div>
          <div style={publicReceiptViewStyles.row}>
            <span>
              Electricity ({bill.prevMeterReading} → {bill.currMeterReading} ={' '}
              {bill.unitsConsumed} units @ {formatCurrency(bill.ratePerUnit, currency)}/unit)
            </span>
            <strong>{formatCurrency(bill.electricityCharge, currency)}</strong>
          </div>
          {bill.previousBalance !== 0 ? (
            <div style={publicReceiptViewStyles.row}>
              <span>
                {bill.previousBalance < 0
                  ? 'Advance Credit Adjusted'
                  : t('createBillPrevBalance')}
              </span>
              <strong>{formatCurrency(bill.previousBalance, currency)}</strong>
            </div>
          ) : null}
          {bill.extraCharges.map((item, idx) => (
            <div key={idx} style={publicReceiptViewStyles.row}>
              <span>{item.label}</span>
              <strong>{formatCurrency(item.amount, currency)}</strong>
            </div>
          ))}
          <div style={publicReceiptViewStyles.totalRow}>
            <span>{t('createBillTotalPayable')}</span>
            <span>{formatCurrency(bill.totalPayable, currency)}</span>
          </div>
          <div style={publicReceiptViewStyles.row}>
            <span>Paid Amount</span>
            <strong>{formatCurrency(bill.paidAmount, currency)}</strong>
          </div>
          <div style={publicReceiptViewStyles.totalRow}>
            <span>
              {bill.remainingBalance < 0
                ? 'Advance Credit (Carried to Next Month)'
                : 'Remaining Balance'}
            </span>
            <span>
              {formatCurrency(Math.abs(bill.remainingBalance), currency)}
            </span>
          </div>

          <div style={publicReceiptViewStyles.formulaBox}>
            <div style={publicReceiptViewStyles.formulaTitle}>
              {t('publicFormulaTitle')}
            </div>
            <div>
              {bill.isMeterReset
                ? `Units = ${bill.currMeterReading} units (Meter Reset)`
                : `Units = Current (${bill.currMeterReading}) - Previous (${bill.prevMeterReading}) = ${bill.unitsConsumed} units`}
            </div>
            <div>
              Electricity = {bill.unitsConsumed} units ×{' '}
              {formatCurrency(bill.ratePerUnit, currency)} ={' '}
              {formatCurrency(bill.electricityCharge, currency)}
            </div>
            <div>
              Total = Base Rent ({formatCurrency(bill.baseRent, currency)}) +
              Electricity ({formatCurrency(bill.electricityCharge, currency)}) +
              Prev Balance ({formatCurrency(bill.previousBalance, currency)})
              {extraTotal !== 0
                ? ` + Extra (${formatCurrency(extraTotal, currency)})`
                : ''}{' '}
              = <strong>{formatCurrency(bill.totalPayable, currency)}</strong>
            </div>
          </div>
        </Card>

        {prevPhotoFullUrl || currPhotoFullUrl ? (
          <Card title={t('publicMeterProofTitle')}>
            <div style={publicReceiptViewStyles.photoGrid}>
              <div style={publicReceiptViewStyles.photoBox}>
                <strong>{t('publicPrevMeter')}</strong> ({bill.prevMeterReading})
                {prevPhotoFullUrl ? (
                  <>
                    <img
                      src={prevPhotoFullUrl}
                      alt={t('publicPrevMeter')}
                      style={publicReceiptViewStyles.photoImg}
                      onClick={() =>
                        setLightboxImage({
                          src: prevPhotoFullUrl,
                          alt: `${t('publicPrevMeter')} (${bill.prevMeterReading})`,
                        })
                      }
                    />
                    <div style={publicReceiptViewStyles.zoomHint}>
                      {t('publicClickToZoom')}
                    </div>
                  </>
                ) : (
                  <div style={{ padding: '24px', opacity: 0.6 }}>-</div>
                )}
              </div>
              <div style={publicReceiptViewStyles.photoBox}>
                <strong>{t('publicCurrMeter')}</strong> ({bill.currMeterReading})
                {currPhotoFullUrl ? (
                  <>
                    <img
                      src={currPhotoFullUrl}
                      alt={t('publicCurrMeter')}
                      style={publicReceiptViewStyles.photoImg}
                      onClick={() =>
                        setLightboxImage({
                          src: currPhotoFullUrl,
                          alt: `${t('publicCurrMeter')} (${bill.currMeterReading})`,
                        })
                      }
                    />
                    <div style={publicReceiptViewStyles.zoomHint}>
                      {t('publicClickToZoom')}
                    </div>
                  </>
                ) : (
                  <div style={{ padding: '24px', opacity: 0.6 }}>-</div>
                )}
              </div>
            </div>
          </Card>
        ) : null}

        {qrFullUrl && !isPaid ? (
          <Card title={t('publicScanAndPay')}>
            <div style={publicReceiptViewStyles.qrSection}>
              <img
                src={qrFullUrl}
                alt={t('publicScanAndPay')}
                style={publicReceiptViewStyles.qrImage}
                onClick={() =>
                  setLightboxImage({
                    src: qrFullUrl,
                    alt: t('publicScanAndPay'),
                  })
                }
              />
              <div>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '16px',
                    marginBottom: '6px',
                  }}
                >
                  {bill.remainingBalance < 0
                    ? `Advance Credit: ${formatCurrency(Math.abs(bill.remainingBalance), currency)}`
                    : `Remaining: ${formatCurrency(bill.remainingBalance, currency)}`}
                </div>
                {settings.upiId ? (
                  <div
                    style={{
                      fontSize: '14px',
                      opacity: 0.85,
                      marginBottom: '12px',
                    }}
                  >
                    UPI ID: <strong>{settings.upiId}</strong>
                  </div>
                ) : null}
                <a href={qrFullUrl} target="_blank" rel="noreferrer">
                  <Button type="button" size="sm">
                    <ExternalLink size={14} />
                    {t('publicPayOpenQr')}
                  </Button>
                </a>
              </div>
            </div>
          </Card>
        ) : null}

        {payments.length > 0 ? (
          <Card title={t('billDetailPaymentHistory')}>
            {payments.map((payment) => (
              <div key={payment.id} style={publicReceiptViewStyles.row}>
                <span>
                  {DateUtil.format(
                    payment.paidAt,
                    DATE_TIME_FORMAT.LONG_DATE,
                  )}{' '}
                  · {payment.method}
                  {payment.referenceNote ? ` (${payment.referenceNote})` : ''}
                </span>
                <strong>{formatCurrency(payment.amount, currency)}</strong>
              </div>
            ))}
          </Card>
        ) : null}

        {pastBills.length > 0 ? (
          <Card title={t('publicPastBills')}>
            {pastBills.map((pb) => (
              <Link
                key={pb.id}
                to={`/bill/${pb.shareToken}`}
                style={publicReceiptViewStyles.pastBillLink}
              >
                <span>
                  {pb.billNumber} (
                  {DateUtil.format(
                    pb.billingPeriodEnd,
                    DATE_TIME_FORMAT.SHORT_DATE,
                  )}
                  )
                </span>
                <strong>
                  {formatCurrency(pb.totalPayable, currency)} · {pb.status}
                </strong>
              </Link>
            ))}
          </Card>
        ) : null}
      </div>

      <ImageLightbox
        src={lightboxImage?.src ?? null}
        alt={lightboxImage?.alt}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  )
}
