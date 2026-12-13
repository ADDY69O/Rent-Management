import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Plus,
  RotateCcw,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { publicApi } from 'entities/api/dashboard.api'
import {
  BILL_STATUS,
  type BillQueryParams,
  type BillStatusType,
} from 'entities/model/bill.model'
import { useRoomsQuery } from 'entities/query/rooms.query'
import { useSettingsQuery } from 'entities/query/settings.query'
import { useTenantsQuery } from 'entities/query/tenants.query'
import { useBillsState } from 'entities/state/bills.state'
import { useFeaturesTranslation } from 'features/locale'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Spinner,
} from 'shared/components'
import { DATE_TIME_FORMAT, DateUtil } from 'shared/utils/date.util'
import {
  buildWhatsAppShareUrl,
  formatCurrency,
} from 'shared/utils/format.util'
import { billsViewStyles } from './styles'

export function BillsView() {
  const { t } = useFeaturesTranslation()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [tenantId, setTenantId] = useState('')
  const [roomId, setRoomId] = useState('')
  const [status, setStatus] = useState('')
  const [month, setMonth] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  const queryParams = useMemo<BillQueryParams>(
    () => ({
      search: search.trim() || undefined,
      tenantId: tenantId || undefined,
      roomId: roomId || undefined,
      status: (status || undefined) as BillStatusType | undefined,
      month: month || undefined,
      fromDate: !month && fromDate ? fromDate : undefined,
      toDate: !month && toDate ? toDate : undefined,
    }),
    [search, tenantId, roomId, status, month, fromDate, toDate],
  )

  const { bills, total, isLoading } = useBillsState(queryParams)
  const { tenants } = useTenantsQuery({ limit: 100 })
  const { rooms } = useRoomsQuery({ limit: 100 })
  const { settings } = useSettingsQuery()
  const [copiedId, setCopiedId] = useState('')

  const currency = settings?.currencySymbol ?? 'Rs'

  const hasActiveFilters = Boolean(
    search || tenantId || roomId || status || month || fromDate || toDate,
  )

  const handleClearFilters = () => {
    setSearch('')
    setTenantId('')
    setRoomId('')
    setStatus('')
    setMonth('')
    setFromDate('')
    setToDate('')
  }

  const handleCopyShareUrl = async (options: {
    billId: string
    shareToken: string
  }) => {
    const shareUrl = `${window.location.origin}/bill/${options.shareToken}`
    await navigator.clipboard.writeText(shareUrl)
    setCopiedId(options.billId)
    setTimeout(() => setCopiedId(''), 2000)
  }

  const filteredTotalAmount = bills.reduce((sum, b) => sum + b.totalPayable, 0)
  const filteredPaidAmount = bills.reduce((sum, b) => sum + b.paidAmount, 0)

  return (
    <div>
      <div style={billsViewStyles.headerRow}>
        <div>
          <h1 style={billsViewStyles.title}>{t('billsTitle')}</h1>
          <p style={billsViewStyles.subtitle}>{t('billsSubtitle')}</p>
        </div>
        <Button type="button" onClick={() => navigate('/bills/new')}>
          <Plus size={16} />
          {t('billsCreateButton')}
        </Button>
      </div>

      <Card style={billsViewStyles.filterCard}>
        <div style={billsViewStyles.filterGrid}>
          <Input
            label={t('billsFilterSearch')}
            placeholder={t('billsFilterSearchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            label={t('billsFilterTenant')}
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            options={[
              { value: '', label: t('billsFilterAllTenants') },
              ...tenants.map((ten) => ({
                value: ten.id,
                label: `${ten.name} (Room ${ten.roomNumber ?? '-'})`,
              })),
            ]}
          />
          <Select
            label={t('billsFilterRoom')}
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            options={[
              { value: '', label: t('billsFilterAllRooms') },
              ...rooms.map((r) => ({
                value: r.id,
                label: `Room ${r.roomNumber}`,
              })),
            ]}
          />
          <Select
            label={t('billsFilterStatus')}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: '', label: t('billsFilterAllStatuses') },
              { value: BILL_STATUS.UNPAID, label: 'Unpaid' },
              { value: BILL_STATUS.PARTIAL, label: 'Partial' },
              { value: BILL_STATUS.PAID, label: 'Paid' },
            ]}
          />
          <Input
            label={t('billsFilterMonth')}
            type="month"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value)
              if (e.target.value) {
                setFromDate('')
                setToDate('')
              }
            }}
          />
          <Input
            label={t('billsFilterFromDate')}
            type="date"
            value={fromDate}
            disabled={Boolean(month)}
            onChange={(e) => setFromDate(e.target.value)}
          />
          <Input
            label={t('billsFilterToDate')}
            type="date"
            value={toDate}
            disabled={Boolean(month)}
            onChange={(e) => setToDate(e.target.value)}
          />
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="secondary"
              onClick={handleClearFilters}
            >
              <RotateCcw size={14} />
              {t('billsFilterClear')}
            </Button>
          ) : null}
        </div>
      </Card>

      <div style={billsViewStyles.summaryBar}>
        <span>
          Showing <strong>{bills.length}</strong> of <strong>{total}</strong>{' '}
          bills
        </span>
        <span>
          Billed: <strong>{formatCurrency(filteredTotalAmount, currency)}</strong>{' '}
          · Collected:{' '}
          <strong>{formatCurrency(filteredPaidAmount, currency)}</strong>
        </span>
      </div>

      {isLoading ? (
        <Spinner />
      ) : bills.length === 0 ? (
        <Card>
          <EmptyState
            title={t('billsEmptyTitle')}
            description={t('billsEmptyDesc')}
            action={
              hasActiveFilters ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleClearFilters}
                >
                  {t('billsFilterClear')}
                </Button>
              ) : (
                <Button type="button" onClick={() => navigate('/bills/new')}>
                  {t('billsCreateButton')}
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div style={billsViewStyles.list}>
          {bills.map((bill) => {
            const shareUrl = `${window.location.origin}/bill/${bill.shareToken}`
            const balanceSummary =
              bill.remainingBalance < 0
                ? `Advance Credit: ${formatCurrency(Math.abs(bill.remainingBalance), currency)}`
                : `Remaining: ${formatCurrency(bill.remainingBalance, currency)}`
            const waUrl = buildWhatsAppShareUrl({
              phone: bill.tenantPhone ?? '',
              message: `Hello ${bill.tenantName ?? ''}, your rent bill (${bill.billNumber}) for Room ${bill.roomNumber ?? ''} is ${formatCurrency(bill.totalPayable, currency)} (${balanceSummary}). View & download receipt: ${shareUrl}`,
            })
            const tone =
              bill.status === BILL_STATUS.PAID
                ? 'success'
                : bill.status === BILL_STATUS.PARTIAL
                  ? 'warning'
                  : 'error'

            return (
              <Card key={bill.id}>
                <div style={billsViewStyles.billRow}>
                  <div style={billsViewStyles.billInfo}>
                    <div style={billsViewStyles.billPrimary}>
                      <span>
                        Room {bill.roomNumber ?? '-'} · {bill.tenantName ?? '-'}
                      </span>
                      <Badge tone={tone}>{bill.status}</Badge>
                    </div>
                    <div style={billsViewStyles.billMeta}>
                      {bill.billNumber} ·{' '}
                      {DateUtil.format(
                        bill.billingPeriodStart,
                        DATE_TIME_FORMAT.SHORT_DATE,
                      )}{' '}
                      to{' '}
                      {DateUtil.format(
                        bill.billingPeriodEnd,
                        DATE_TIME_FORMAT.SHORT_DATE,
                      )}
                      <br />
                      Total: {formatCurrency(bill.totalPayable, currency)} ·{' '}
                      Paid: {formatCurrency(bill.paidAmount, currency)} ·{' '}
                      <strong>{balanceSummary}</strong>
                    </div>
                  </div>

                  <div style={billsViewStyles.actions}>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        void handleCopyShareUrl({
                          billId: bill.id,
                          shareToken: bill.shareToken,
                        })
                      }}
                    >
                      {copiedId === bill.id ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}
                      {copiedId === bill.id
                        ? t('billCopiedLink')
                        : t('billCopyLink')}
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
                      <Button type="button" variant="secondary" size="sm">
                        <Download size={14} />
                        {t('billDownloadPdf')}
                      </Button>
                    </a>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => navigate(`/bills/${bill.id}`)}
                    >
                      <ExternalLink size={14} />
                      {t('billViewDetail')}
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
