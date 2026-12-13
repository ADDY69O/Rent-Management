import { BellRing, PlusCircle } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTriggerRemindersMutation } from 'entities/mutation/payments.mutation'
import { useDashboardSummaryQuery } from 'entities/query/dashboard.query'
import { useSettingsQuery } from 'entities/query/settings.query'
import { useFeaturesTranslation } from 'features/locale'
import { extractApiErrorMessage } from 'shared/api/httpClient'
import { Badge, Button, Card, EmptyState, Spinner } from 'shared/components'
import { formatCurrency } from 'shared/utils/format.util'
import { dashboardViewStyles } from './styles'

export function DashboardView() {
  const { t } = useFeaturesTranslation()
  const navigate = useNavigate()
  const { summary, isLoading } = useDashboardSummaryQuery()
  const { settings } = useSettingsQuery()
  const [reminderFeedback, setReminderFeedback] = useState('')

  const triggerMutation = useTriggerRemindersMutation({
    onSuccess: (res) => setReminderFeedback(res.message),
    onError: (err) => setReminderFeedback(extractApiErrorMessage(err)),
  })

  if (isLoading || !summary) {
    return <Spinner />
  }

  const currency = settings?.currencySymbol ?? '₹'

  return (
    <div>
      <div style={dashboardViewStyles.headerRow}>
        <div>
          <h1 style={dashboardViewStyles.title}>{t('dashboardTitle')}</h1>
          <p style={dashboardViewStyles.subtitle}>{t('dashboardSubtitle')}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          disabled={triggerMutation.isPending}
          onClick={() => triggerMutation.mutate()}
        >
          <BellRing size={16} />
          {t('dashboardSendReminders')}
        </Button>
      </div>

      {reminderFeedback ? (
        <div style={dashboardViewStyles.noticeBanner}>{reminderFeedback}</div>
      ) : null}

      <div style={dashboardViewStyles.statsGrid}>
        <Card>
          <div style={dashboardViewStyles.statLabel}>
            {t('dashboardOccupiedRooms')}
          </div>
          <div style={dashboardViewStyles.statValue}>
            {summary.rooms.occupied} / {summary.rooms.total}
          </div>
        </Card>
        <Card>
          <div style={dashboardViewStyles.statLabel}>
            {t('dashboardTotalBilled')}
          </div>
          <div style={dashboardViewStyles.statValue}>
            {formatCurrency(summary.billing.totalBilled, currency)}
          </div>
        </Card>
        <Card>
          <div style={dashboardViewStyles.statLabel}>
            {t('dashboardCollected')}
          </div>
          <div style={dashboardViewStyles.statValue}>
            {formatCurrency(summary.billing.totalCollected, currency)}
          </div>
        </Card>
        <Card>
          <div style={dashboardViewStyles.statLabel}>
            {t('dashboardPending')}
          </div>
          <div style={dashboardViewStyles.statValue}>
            {formatCurrency(summary.billing.totalPending, currency)}
          </div>
        </Card>
      </div>

      <div style={dashboardViewStyles.twoColGrid}>
        <Card title={t('dashboardUpcomingReadings')}>
          {summary.upcomingReadings.length === 0 ? (
            <EmptyState title={t('dashboardNoUpcomingReadings')} />
          ) : (
            <div style={dashboardViewStyles.list}>
              {summary.upcomingReadings.map((item) => (
                <div key={item.tenantId} style={dashboardViewStyles.listItem}>
                  <div>
                    <div style={dashboardViewStyles.itemPrimary}>
                      Room {item.roomNumber} · {item.tenantName}
                    </div>
                    <div style={dashboardViewStyles.itemSecondary}>
                      {t('dashboardDueOnDay')}: {item.billingDayOfMonth} · Prev:{' '}
                      {item.lastMeterReading}
                    </div>
                  </div>
                  <div style={dashboardViewStyles.itemRight}>
                    {item.isDueToday ? (
                      <Badge tone="warning">{t('dashboardDueToday')}</Badge>
                    ) : null}
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        navigate(`/bills/new?tenantId=${item.tenantId}`)
                      }
                    >
                      <PlusCircle size={14} />
                      {t('dashboardGenerateBill')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title={t('dashboardUnpaidBills')}>
          {summary.recentUnpaidBills.length === 0 ? (
            <EmptyState title={t('dashboardNoUnpaidBills')} />
          ) : (
            <div style={dashboardViewStyles.list}>
              {summary.recentUnpaidBills.map((bill) => (
                <div key={bill.id} style={dashboardViewStyles.listItem}>
                  <div>
                    <div style={dashboardViewStyles.itemPrimary}>
                      Room {bill.roomNumber ?? '-'} · {bill.tenantName ?? '-'}
                    </div>
                    <div style={dashboardViewStyles.itemSecondary}>
                      {bill.billNumber} · Remaining:{' '}
                      {formatCurrency(bill.remainingBalance, currency)}
                    </div>
                  </div>
                  <div style={dashboardViewStyles.itemRight}>
                    <Badge tone={bill.status === 'PARTIAL' ? 'warning' : 'error'}>
                      {bill.status}
                    </Badge>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(`/bills/${bill.id}`)}
                    >
                      {t('billViewDetail')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
