import { yupResolver } from '@hookform/resolvers/yup'
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  MessageCircle,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { publicApi } from 'entities/api/dashboard.api'
import { BILL_STATUS } from 'entities/model/bill.model'
import {
  PAYMENT_METHOD,
  type PaymentMethodType,
} from 'entities/model/payment.model'
import { useBillDetailQuery } from 'entities/query/bills.query'
import { useSettingsQuery } from 'entities/query/settings.query'
import { paymentFormSchema } from 'entities/schema/settings.schema'
import { usePaymentsState } from 'entities/state/payments.state'
import { useFeaturesTranslation } from 'features/locale'
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  ImageLightbox,
  Input,
  Select,
  Spinner,
} from 'shared/components'
import { DATE_TIME_FORMAT, DateUtil } from 'shared/utils/date.util'
import {
  buildWhatsAppShareUrl,
  formatCurrency,
  resolveAssetUrl,
} from 'shared/utils/format.util'
import { billDetailViewStyles } from './styles'

interface PaymentFormValues {
  amount: number
  method: string
  referenceNote: string
  paidAt: string
}

export function BillDetailView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t } = useFeaturesTranslation()
  const { bill, isLoading } = useBillDetailQuery(id)
  const { settings } = useSettingsQuery()
  const { payments, isSaving, createPayment, deletePayment } =
    usePaymentsState(id)
  const [copied, setCopied] = useState(false)
  const [lightboxImage, setLightboxImage] = useState<{
    src: string
    alt: string
  } | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: yupResolver(paymentFormSchema) as never,
    defaultValues: {
      amount: 0,
      method: PAYMENT_METHOD.UPI,
      referenceNote: '',
      paidAt: new Date().toISOString().slice(0, 10),
    },
  })

  useEffect(() => {
    if (bill && bill.remainingBalance > 0) {
      reset({
        amount: bill.remainingBalance,
        method: PAYMENT_METHOD.UPI,
        referenceNote: '',
        paidAt: new Date().toISOString().slice(0, 10),
      })
    }
  }, [bill, reset])

  if (isLoading || !bill) {
    return <Spinner />
  }

  const currency = settings?.currencySymbol ?? '₹'
  const shareUrl = `${window.location.origin}/bill/${bill.shareToken}`
  const waUrl = buildWhatsAppShareUrl({
    phone: bill.tenantPhone ?? '',
    message: `Hello ${bill.tenantName ?? ''}, your rent bill (${bill.billNumber}) for Room ${bill.roomNumber ?? ''} is ${formatCurrency(bill.totalPayable, currency)} (${bill.remainingBalance < 0 ? `Advance Credit: ${formatCurrency(Math.abs(bill.remainingBalance), currency)}` : `Remaining: ${formatCurrency(bill.remainingBalance, currency)}`}). View & download receipt: ${shareUrl}`,
  })

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const onSubmitPayment = async (values: PaymentFormValues) => {
    await createPayment({
      billId: bill.id,
      amount: Number(values.amount),
      method: values.method as PaymentMethodType,
      referenceNote: values.referenceNote,
      paidAt: values.paidAt,
    })
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t('dashboardTitle'), to: '/' },
          { label: t('billsTitle'), to: '/bills' },
          { label: bill.billNumber },
        ]}
      />
      <div style={billDetailViewStyles.topBar}>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => navigate('/bills')}
        >
          <ArrowLeft size={16} />
          {t('billDetailBack')}
        </Button>

        <div style={billDetailViewStyles.actionRow}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              void handleCopy()
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? t('billCopiedLink') : t('billCopyLink')}
          </Button>
          {bill.tenantPhone ? (
            <a href={waUrl} target="_blank" rel="noreferrer">
              <Button type="button" variant="secondary" size="sm">
                <MessageCircle size={14} />
                {t('billWhatsAppShare')}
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
      </div>

      <div style={billDetailViewStyles.grid}>
        <Card
          title={`${bill.billNumber} · Room ${bill.roomNumber ?? '-'}`}
          action={
            <Badge
              tone={
                bill.status === BILL_STATUS.PAID
                  ? 'success'
                  : bill.status === BILL_STATUS.PARTIAL
                    ? 'warning'
                    : 'error'
              }
            >
              {bill.status}
            </Badge>
          }
        >
          <div style={billDetailViewStyles.row}>
            <span>Tenant</span>
            <strong>{bill.tenantName}</strong>
          </div>
          {bill.tenantPhone ? (
            <div style={billDetailViewStyles.row}>
              <span>{t('publicTenantPhone')}</span>
              <strong>{bill.tenantPhone}</strong>
            </div>
          ) : null}
          <div style={billDetailViewStyles.row}>
            <span>Period</span>
            <strong>
              {DateUtil.format(
                bill.billingPeriodStart,
                DATE_TIME_FORMAT.SHORT_DATE,
              )}{' '}
              →{' '}
              {DateUtil.format(
                bill.billingPeriodEnd,
                DATE_TIME_FORMAT.SHORT_DATE,
              )}
            </strong>
          </div>
          <div style={billDetailViewStyles.row}>
            <span>{t('createBillBaseRent')}</span>
            <strong>{formatCurrency(bill.baseRent, currency)}</strong>
          </div>
          <div style={billDetailViewStyles.row}>
            <span>
              Electricity ({bill.prevMeterReading} → {bill.currMeterReading} ={' '}
              {bill.unitsConsumed} units)
            </span>
            <strong>{formatCurrency(bill.electricityCharge, currency)}</strong>
          </div>
          {bill.previousBalance !== 0 ? (
            <div style={billDetailViewStyles.row}>
              <span>
                {bill.previousBalance < 0
                  ? 'Advance Credit Adjusted'
                  : t('createBillPrevBalance')}
              </span>
              <strong>{formatCurrency(bill.previousBalance, currency)}</strong>
            </div>
          ) : null}
          {bill.extraCharges.map((item, idx) => (
            <div key={idx} style={billDetailViewStyles.row}>
              <span>{item.label}</span>
              <strong>{formatCurrency(item.amount, currency)}</strong>
            </div>
          ))}
          <div style={billDetailViewStyles.totalRow}>
            <span>{t('createBillTotalPayable')}</span>
            <span>{formatCurrency(bill.totalPayable, currency)}</span>
          </div>
          <div style={billDetailViewStyles.row}>
            <span>Paid Amount</span>
            <strong>{formatCurrency(bill.paidAmount, currency)}</strong>
          </div>
          <div style={billDetailViewStyles.totalRow}>
            <span>
              {bill.remainingBalance < 0
                ? 'Advance Credit (Next Month)'
                : 'Remaining Balance'}
            </span>
            <span>
              {formatCurrency(Math.abs(bill.remainingBalance), currency)}
            </span>
          </div>

          <div style={billDetailViewStyles.formulaBox}>
            <strong>{t('publicFormulaTitle')}:</strong>{' '}
            {bill.isMeterReset
              ? `${bill.currMeterReading} units (Meter Reset)`
              : `(${bill.currMeterReading} - ${bill.prevMeterReading}) = ${bill.unitsConsumed} units`}{' '}
            × {formatCurrency(bill.ratePerUnit, currency)} ={' '}
            {formatCurrency(bill.electricityCharge, currency)} | Total ={' '}
            {formatCurrency(bill.baseRent, currency)} +{' '}
            {formatCurrency(bill.electricityCharge, currency)} +{' '}
            {formatCurrency(bill.previousBalance, currency)} ={' '}
            <strong>{formatCurrency(bill.totalPayable, currency)}</strong>
          </div>

          {bill.prevMeterPhotoUrl || bill.currMeterPhotoUrl ? (
            <div style={billDetailViewStyles.photoGrid}>
              <div style={billDetailViewStyles.photoBox}>
                <small>{t('publicPrevMeter')}</small>
                {bill.prevMeterPhotoUrl ? (
                  <img
                    src={resolveAssetUrl(bill.prevMeterPhotoUrl)}
                    alt={t('publicPrevMeter')}
                    style={billDetailViewStyles.photoImg}
                    onClick={() =>
                      setLightboxImage({
                        src: resolveAssetUrl(bill.prevMeterPhotoUrl),
                        alt: `${t('publicPrevMeter')} (${bill.prevMeterReading})`,
                      })
                    }
                  />
                ) : (
                  <div>-</div>
                )}
              </div>
              <div style={billDetailViewStyles.photoBox}>
                <small>{t('publicCurrMeter')}</small>
                {bill.currMeterPhotoUrl ? (
                  <img
                    src={resolveAssetUrl(bill.currMeterPhotoUrl)}
                    alt={t('publicCurrMeter')}
                    style={billDetailViewStyles.photoImg}
                    onClick={() =>
                      setLightboxImage({
                        src: resolveAssetUrl(bill.currMeterPhotoUrl),
                        alt: `${t('publicCurrMeter')} (${bill.currMeterReading})`,
                      })
                    }
                  />
                ) : (
                  <div>-</div>
                )}
              </div>
            </div>
          ) : null}
        </Card>

        <Card title={t('billDetailRecordPayment')}>
          <form
            onSubmit={(e) => {
              void handleSubmit(onSubmitPayment)(e)
            }}
            style={billDetailViewStyles.form}
          >
            <Input
              label={t('billDetailPaymentAmount')}
              type="number"
              step="any"
              error={errors.amount?.message}
              {...register('amount')}
            />
            <Select
              label={t('billDetailPaymentMethod')}
              options={[
                { value: PAYMENT_METHOD.UPI, label: 'UPI' },
                { value: PAYMENT_METHOD.CASH, label: 'Cash' },
                { value: PAYMENT_METHOD.BANK_TRANSFER, label: 'Bank Transfer' },
              ]}
              {...register('method')}
            />
            <Input
              label={t('billDetailPaymentDate')}
              type="date"
              error={errors.paidAt?.message}
              {...register('paidAt')}
            />
            <Input
              label={t('billDetailPaymentRef')}
              {...register('referenceNote')}
            />
            <Button type="submit" disabled={isSaving}>
              {t('billDetailAddPaymentBtn')}
            </Button>
          </form>

          <h4 style={{ margin: '0 0 10px', fontSize: '15px' }}>
            {t('billDetailPaymentHistory')}
          </h4>
          {payments.length === 0 ? (
            <p style={{ fontSize: '13px', opacity: 0.7 }}>
              {t('billDetailNoPayments')}
            </p>
          ) : (
            payments.map((payment) => (
              <div key={payment.id} style={billDetailViewStyles.paymentItem}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>
                    {formatCurrency(payment.amount, currency)} · {payment.method}
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.75 }}>
                    {DateUtil.format(
                      payment.paidAt,
                      DATE_TIME_FORMAT.SHORT_DATE,
                    )}{' '}
                    {payment.referenceNote ? `· ${payment.referenceNote}` : ''}
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    void deletePayment(payment.id)
                  }}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            ))
          )}
        </Card>
      </div>

      <ImageLightbox
        src={lightboxImage?.src ?? null}
        alt={lightboxImage?.alt}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  )
}
