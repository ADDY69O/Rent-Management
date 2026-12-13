import { Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { ExtraChargeItem } from 'entities/model/bill.model'
import { useBillPrefillQuery } from 'entities/query/bills.query'
import { useSettingsQuery } from 'entities/query/settings.query'
import { useTenantsQuery } from 'entities/query/tenants.query'
import { useBillsState } from 'entities/state/bills.state'
import { useFeaturesTranslation } from 'features/locale'
import { extractApiErrorMessage } from 'shared/api/httpClient'
import {
  Breadcrumbs,
  Button,
  Card,
  ImageUpload,
  Input,
  Select,
  Spinner,
} from 'shared/components'
import { formatCurrency } from 'shared/utils/format.util'
import { createBillViewStyles } from './styles'

export function CreateBillView() {
  const { t } = useFeaturesTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialTenantId = searchParams.get('tenantId') ?? ''

  const { tenants, isLoading: isLoadingTenants } = useTenantsQuery({
    isActive: true,
  })
  const { settings } = useSettingsQuery()
  const { saveBill, isSaving } = useBillsState()

  const [tenantId, setTenantId] = useState(initialTenantId)
  const { prefill } = useBillPrefillQuery(tenantId || undefined)

  const [billingPeriodStart, setBillingPeriodStart] = useState('')
  const [billingPeriodEnd, setBillingPeriodEnd] = useState('')
  const [baseRent, setBaseRent] = useState('0')
  const [prevMeterReading, setPrevMeterReading] = useState('0')
  const [prevMeterPhotoUrl, setPrevMeterPhotoUrl] = useState('')
  const [currMeterReading, setCurrMeterReading] = useState('0')
  const [currMeterPhotoUrl, setCurrMeterPhotoUrl] = useState('')
  const [isMeterReset, setIsMeterReset] = useState(false)
  const [ratePerUnit, setRatePerUnit] = useState('8')
  const [previousBalance, setPreviousBalance] = useState('0')
  const [extraCharges, setExtraCharges] = useState<ExtraChargeItem[]>([])
  const [notes, setNotes] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!tenantId && tenants.length > 0) {
      setTenantId(tenants[0].id)
    }
  }, [tenantId, tenants])

  useEffect(() => {
    if (prefill) {
      setBillingPeriodStart(prefill.suggestedPeriodStart)
      setBillingPeriodEnd(prefill.suggestedPeriodEnd)
      setBaseRent(String(prefill.baseRent))
      setRatePerUnit(String(prefill.ratePerUnit))
      setPrevMeterReading(String(prefill.prevMeterReading))
      setPrevMeterPhotoUrl(prefill.prevMeterPhotoUrl)
      setCurrMeterReading(String(prefill.prevMeterReading))
      setPreviousBalance(String(prefill.previousBalance))
    }
  }, [prefill])

  if (isLoadingTenants) {
    return <Spinner />
  }

  const baseRentNum = Number(baseRent) || 0
  const prevMeterNum = Number(prevMeterReading) || 0
  const currMeterNum = Number(currMeterReading) || 0
  const rateNum = Number(ratePerUnit) || 0
  const prevBalanceNum = Number(previousBalance) || 0

  const currency = settings?.currencySymbol ?? '₹'
  const unitsConsumed = isMeterReset
    ? currMeterNum
    : Math.max(0, currMeterNum - prevMeterNum)
  const electricityCharge = Math.round(unitsConsumed * rateNum * 100) / 100
  const extraTotal = extraCharges.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  )
  const totalPayable =
    Math.round(
      (baseRentNum + electricityCharge + prevBalanceNum + extraTotal) * 100,
    ) / 100

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      const created = await saveBill({
        tenantId,
        billingPeriodStart,
        billingPeriodEnd,
        baseRent: baseRentNum,
        prevMeterReading: prevMeterNum,
        prevMeterPhotoUrl,
        currMeterReading: currMeterNum,
        currMeterPhotoUrl,
        isMeterReset,
        ratePerUnit: rateNum,
        previousBalance: prevBalanceNum,
        extraCharges: extraCharges.filter((c) => c.label.trim().length > 0),
        notes,
      })
      navigate(`/bills/${created.id}`)
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err))
    }
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t('dashboardTitle'), to: '/' },
          { label: t('billsTitle'), to: '/bills' },
          { label: t('createBillTitle') },
        ]}
      />
      <div style={createBillViewStyles.headerRow}>
        <h1 style={createBillViewStyles.title}>{t('createBillTitle')}</h1>
        <p style={createBillViewStyles.subtitle}>{t('createBillSubtitle')}</p>
      </div>

      <div style={createBillViewStyles.layoutGrid}>
        <Card>
          <form
            onSubmit={(e) => {
              void handleSubmit(e)
            }}
            style={createBillViewStyles.form}
          >
            <Select
              label={t('createBillSelectTenant')}
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              options={tenants.map((ten) => ({
                value: ten.id,
                label: `Room ${ten.roomNumber ?? '-'} · ${ten.name}`,
              }))}
            />

            <div style={createBillViewStyles.row}>
              <Input
                label={t('createBillPeriodStart')}
                type="date"
                value={billingPeriodStart}
                onChange={(e) => setBillingPeriodStart(e.target.value)}
              />
              <Input
                label={t('createBillPeriodEnd')}
                type="date"
                value={billingPeriodEnd}
                onChange={(e) => setBillingPeriodEnd(e.target.value)}
              />
            </div>

            <div style={createBillViewStyles.row}>
              <Input
                label={t('createBillBaseRent')}
                type="number"
                step="any"
                value={baseRent}
                onChange={(e) => setBaseRent(e.target.value)}
              />
              <Input
                label={t('createBillRatePerUnit')}
                type="number"
                step="any"
                value={ratePerUnit}
                onChange={(e) => setRatePerUnit(e.target.value)}
              />
            </div>

            <div style={createBillViewStyles.row}>
              <Input
                label={t('createBillPrevReading')}
                type="number"
                step="any"
                value={prevMeterReading}
                onChange={(e) => setPrevMeterReading(e.target.value)}
              />
              <Input
                label={t('createBillCurrReading')}
                type="number"
                step="any"
                value={currMeterReading}
                onChange={(e) => setCurrMeterReading(e.target.value)}
              />
            </div>

            <label style={createBillViewStyles.checkboxRow}>
              <input
                type="checkbox"
                checked={isMeterReset}
                onChange={(e) => setIsMeterReset(e.target.checked)}
              />
              <span>{t('createBillMeterReset')}</span>
            </label>

            <div style={createBillViewStyles.row}>
              <ImageUpload
                label={t('createBillPrevPhoto')}
                category="meter"
                value={prevMeterPhotoUrl}
                onChange={setPrevMeterPhotoUrl}
              />
              <ImageUpload
                label={t('createBillCurrPhoto')}
                category="meter"
                value={currMeterPhotoUrl}
                onChange={setCurrMeterPhotoUrl}
              />
            </div>

            <Input
              label={t('createBillPrevBalance')}
              type="number"
              step="any"
              value={previousBalance}
              onChange={(e) => setPreviousBalance(e.target.value)}
            />

            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 600 }}>
                  {t('createBillExtraCharges')}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setExtraCharges((prev) => [
                      ...prev,
                      { label: '', amount: 0 },
                    ])
                  }
                >
                  <Plus size={14} />
                  {t('createBillAddExtra')}
                </Button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {extraCharges.map((item, idx) => (
                  <div key={idx} style={createBillViewStyles.extraItemRow}>
                    <Input
                      placeholder={t('createBillExtraLabelPlaceholder')}
                      value={item.label}
                      onChange={(e) =>
                        setExtraCharges((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, label: e.target.value } : row,
                          ),
                        )
                      }
                    />
                    <Input
                      type="number"
                      step="any"
                      value={item.amount}
                      onChange={(e) =>
                        setExtraCharges((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, amount: Number(e.target.value) }
                              : row,
                          ),
                        )
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setExtraCharges((prev) =>
                          prev.filter((_, i) => i !== idx),
                        )
                      }
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <Input
              label={t('createBillNotes')}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            {errorMsg ? (
              <div style={createBillViewStyles.errorBanner}>{errorMsg}</div>
            ) : null}

            <Button type="submit" disabled={isSaving || !tenantId} fullWidth>
              {t('createBillSubmit')}
            </Button>
          </form>
        </Card>

        <Card title={t('createBillSummaryTitle')}>
          <div style={createBillViewStyles.summaryRow}>
            <span>{t('createBillBaseRent')}</span>
            <strong>{formatCurrency(baseRentNum, currency)}</strong>
          </div>
          <div style={createBillViewStyles.summaryRow}>
            <span>{t('createBillUnitsConsumed')}</span>
            <strong>{unitsConsumed} units</strong>
          </div>
          <div style={createBillViewStyles.summaryRow}>
            <span>{t('createBillElectricityCharge')}</span>
            <strong>{formatCurrency(electricityCharge, currency)}</strong>
          </div>
          <div style={createBillViewStyles.summaryRow}>
            <span>{t('createBillPrevBalance')}</span>
            <strong>{formatCurrency(prevBalanceNum, currency)}</strong>
          </div>
          {extraTotal !== 0 ? (
            <div style={createBillViewStyles.summaryRow}>
              <span>{t('createBillExtraCharges')}</span>
              <strong>{formatCurrency(extraTotal, currency)}</strong>
            </div>
          ) : null}
          <div style={createBillViewStyles.summaryTotalRow}>
            <span>{t('createBillTotalPayable')}</span>
            <span>{formatCurrency(totalPayable, currency)}</span>
          </div>
        </Card>
      </div>
    </div>
  )
}
