import { useQueryClient } from '@tanstack/react-query'
import { Download, ExternalLink, LogOut, Moon, Sun } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { publicApi } from 'entities/api/dashboard.api'
import { BILL_STATUS } from 'entities/model/bill.model'
import {
  TENANT_PORTAL_QUERY_KEY,
  useTenantPortalQuery,
} from 'entities/query/tenant-portal.query'
import { TenantLoginScreen } from 'features/components/TenantLoginScreen'
import { useFeaturesTranslation } from 'features/locale'
import { TENANT_TOKEN_STORAGE_KEY } from 'shared/api/httpClient'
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
import { formatCurrency } from 'shared/utils/format.util'
import { tenantPortalViewStyles } from './styles'

export function TenantPortalView() {
  const { t } = useFeaturesTranslation()
  const queryClient = useQueryClient()
  const { portal, hasToken, isLoading, refetch } = useTenantPortalQuery()
  const [statusFilter, setStatusFilter] = useState('')
  const [monthFilter, setMonthFilter] = useState('')
  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'dark',
  )

  const handleToggleTheme = () => {
    const next = isDark ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    setIsDark(!isDark)
  }

  const handleSignOut = () => {
    localStorage.removeItem(TENANT_TOKEN_STORAGE_KEY)
    queryClient.removeQueries({ queryKey: [TENANT_PORTAL_QUERY_KEY] })
    window.location.href = '/tenant'
  }

  const filteredBills = useMemo(() => {
    const allBills = portal?.bills ?? []
    return allBills.filter((bill) => {
      if (statusFilter && bill.status !== statusFilter) {
        return false
      }
      if (monthFilter && !bill.billingPeriodEnd.startsWith(monthFilter)) {
        return false
      }
      return true
    })
  }, [portal, statusFilter, monthFilter])

  if (!hasToken) {
    return (
      <TenantLoginScreen
        onAuthenticated={() => {
          void refetch()
        }}
      />
    )
  }

  if (isLoading) {
    return <Spinner />
  }

  if (!portal) {
    return (
      <TenantLoginScreen
        onAuthenticated={() => {
          void refetch()
        }}
      />
    )
  }

  const {
    tenant,
    bills,
    currencySymbol,
    houseName,
    houseAddress,
    ownerName,
    ownerPhone,
  } = portal
  const currency = currencySymbol || 'Rs'

  const totalBilled = bills.reduce((sum, b) => sum + b.totalPayable, 0)
  const totalPaid = bills.reduce((sum, b) => sum + b.paidAmount, 0)
  const latestBalance = bills.length > 0 ? bills[0].remainingBalance : 0

  return (
    <div style={tenantPortalViewStyles.page}>
      <div style={tenantPortalViewStyles.container}>
        <Card>
          <div style={tenantPortalViewStyles.topBar}>
            <div>
              <h1 style={tenantPortalViewStyles.title}>
                {houseName} · Room {tenant.roomNumber ?? '-'}
              </h1>
              {houseAddress ? (
                <p style={tenantPortalViewStyles.subtitle}>{houseAddress}</p>
              ) : null}
              {ownerName || ownerPhone ? (
                <p style={tenantPortalViewStyles.subtitle}>
                  Owner: {ownerName || '-'} · {ownerPhone || '-'}
                </p>
              ) : null}
            </div>

            <div style={tenantPortalViewStyles.topActions}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleToggleTheme}
              >
                {isDark ? <Sun size={14} /> : <Moon size={14} />}
                {isDark ? t('publicDayMode') : t('publicNightMode')}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSignOut}
              >
                <LogOut size={14} />
                {t('tenantPortalSignOut')}
              </Button>
            </div>
          </div>
        </Card>

        <div style={tenantPortalViewStyles.statsGrid}>
          <Card>
            <div style={tenantPortalViewStyles.statLabel}>Total Billed</div>
            <div style={tenantPortalViewStyles.statValue}>
              {formatCurrency(totalBilled, currency)}
            </div>
          </Card>
          <Card>
            <div style={tenantPortalViewStyles.statLabel}>Total Paid</div>
            <div style={tenantPortalViewStyles.statValue}>
              {formatCurrency(totalPaid, currency)}
            </div>
          </Card>
          <Card>
            <div style={tenantPortalViewStyles.statLabel}>
              {latestBalance < 0 ? 'Advance Credit' : 'Current Balance Due'}
            </div>
            <div style={tenantPortalViewStyles.statValue}>
              {formatCurrency(Math.abs(latestBalance), currency)}
            </div>
          </Card>
          <Card>
            <div style={tenantPortalViewStyles.statLabel}>
              Latest Meter Reading
            </div>
            <div style={tenantPortalViewStyles.statValue}>
              {tenant.lastMeterReading} units
            </div>
          </Card>
        </div>

        <Card title="My Tenancy Details">
          <div style={tenantPortalViewStyles.detailsGrid}>
            <div style={tenantPortalViewStyles.detailItem}>
              <div style={tenantPortalViewStyles.detailLabel}>Tenant Name</div>
              <div style={tenantPortalViewStyles.detailValue}>{tenant.name}</div>
            </div>
            <div style={tenantPortalViewStyles.detailItem}>
              <div style={tenantPortalViewStyles.detailLabel}>Mobile Number</div>
              <div style={tenantPortalViewStyles.detailValue}>
                {tenant.phone}
              </div>
            </div>
            <div style={tenantPortalViewStyles.detailItem}>
              <div style={tenantPortalViewStyles.detailLabel}>Email</div>
              <div style={tenantPortalViewStyles.detailValue}>
                {tenant.email || '-'}
              </div>
            </div>
            <div style={tenantPortalViewStyles.detailItem}>
              <div style={tenantPortalViewStyles.detailLabel}>
                Base Monthly Rent
              </div>
              <div style={tenantPortalViewStyles.detailValue}>
                {formatCurrency(tenant.monthlyRent, currency)}
              </div>
            </div>
            <div style={tenantPortalViewStyles.detailItem}>
              <div style={tenantPortalViewStyles.detailLabel}>
                Electricity Rate
              </div>
              <div style={tenantPortalViewStyles.detailValue}>
                {formatCurrency(tenant.electricityRatePerUnit, currency)} / unit
              </div>
            </div>
            <div style={tenantPortalViewStyles.detailItem}>
              <div style={tenantPortalViewStyles.detailLabel}>
                Security Deposit
              </div>
              <div style={tenantPortalViewStyles.detailValue}>
                {formatCurrency(tenant.securityDeposit, currency)}
              </div>
            </div>
            <div style={tenantPortalViewStyles.detailItem}>
              <div style={tenantPortalViewStyles.detailLabel}>Billing Day</div>
              <div style={tenantPortalViewStyles.detailValue}>
                Day {tenant.billingDayOfMonth} of every month
              </div>
            </div>
            <div style={tenantPortalViewStyles.detailItem}>
              <div style={tenantPortalViewStyles.detailLabel}>Move-In Date</div>
              <div style={tenantPortalViewStyles.detailValue}>
                {DateUtil.format(tenant.moveInDate, DATE_TIME_FORMAT.LONG_DATE)}
              </div>
            </div>
          </div>
        </Card>

        <Card title={t('tenantPortalTitle')}>
          <div style={tenantPortalViewStyles.filterRow}>
            <Select
              label={t('billsFilterStatus')}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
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
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
            />
          </div>

          {filteredBills.length === 0 ? (
            <EmptyState title={t('tenantPortalNoBills')} />
          ) : (
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              {filteredBills.map((bill) => {
                const tone =
                  bill.status === BILL_STATUS.PAID
                    ? 'success'
                    : bill.status === BILL_STATUS.PARTIAL
                      ? 'warning'
                      : 'error'
                const balanceText =
                  bill.remainingBalance < 0
                    ? `Advance Credit: ${formatCurrency(Math.abs(bill.remainingBalance), currency)}`
                    : `Remaining: ${formatCurrency(bill.remainingBalance, currency)}`

                return (
                  <Card key={bill.id}>
                    <div style={tenantPortalViewStyles.billRow}>
                      <div>
                        <div style={tenantPortalViewStyles.billTitleRow}>
                          <span style={tenantPortalViewStyles.billTitle}>
                            {bill.billNumber}
                          </span>
                          <Badge tone={tone}>{bill.status}</Badge>
                        </div>
                        <div style={tenantPortalViewStyles.billMeta}>
                          Period:{' '}
                          {DateUtil.format(
                            bill.billingPeriodStart,
                            DATE_TIME_FORMAT.LONG_DATE,
                          )}{' '}
                          to{' '}
                          {DateUtil.format(
                            bill.billingPeriodEnd,
                            DATE_TIME_FORMAT.LONG_DATE,
                          )}
                        </div>
                        <div style={tenantPortalViewStyles.breakdownGrid}>
                          <span>
                            Rent: <strong>{formatCurrency(bill.baseRent, currency)}</strong>
                          </span>
                          <span>
                            Electricity:{' '}
                            <strong>
                              {formatCurrency(bill.electricityCharge, currency)}
                            </strong>{' '}
                            ({bill.prevMeterReading} → {bill.currMeterReading} ={' '}
                            {bill.unitsConsumed} units)
                          </span>
                          <span>
                            Total:{' '}
                            <strong>{formatCurrency(bill.totalPayable, currency)}</strong>
                          </span>
                          <span>
                            Paid:{' '}
                            <strong>{formatCurrency(bill.paidAmount, currency)}</strong>
                          </span>
                          <span>
                            <strong>{balanceText}</strong>
                          </span>
                        </div>
                      </div>

                      <div style={tenantPortalViewStyles.billActions}>
                        <Link to={`/bill/${bill.shareToken}`}>
                          <Button type="button" variant="secondary" size="sm">
                            <ExternalLink size={14} />
                            {t('billViewDetail')}
                          </Button>
                        </Link>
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
                  </Card>
                )
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
