import { FilePlus2, LogOut, Pencil, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Tenant } from 'entities/model/tenant.model'
import { useRoomsQuery } from 'entities/query/rooms.query'
import { useSettingsQuery } from 'entities/query/settings.query'
import { useTenantsState } from 'entities/state/tenants.state'
import { useFeaturesTranslation } from 'features/locale'
import { Badge, Button, Card, EmptyState, Spinner } from 'shared/components'
import { useSharedTranslation } from 'shared/locale'
import { DATE_TIME_FORMAT, DateUtil } from 'shared/utils/date.util'
import { formatCurrency } from 'shared/utils/format.util'
import { TenantModal } from './TenantModal'
import { tenantsViewStyles } from './styles'

export function TenantsView() {
  const { t } = useFeaturesTranslation()
  const { t: tShared } = useSharedTranslation()
  const navigate = useNavigate()
  const { tenants, isLoading, isSaving, saveTenant, moveOutTenant } =
    useTenantsState()
  const { rooms } = useRoomsQuery()
  const { settings } = useSettingsQuery()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null)

  if (isLoading) {
    return <Spinner />
  }

  const currency = settings?.currencySymbol ?? '₹'

  return (
    <div>
      <div style={tenantsViewStyles.headerRow}>
        <div>
          <h1 style={tenantsViewStyles.title}>{t('tenantsTitle')}</h1>
          <p style={tenantsViewStyles.subtitle}>{t('tenantsSubtitle')}</p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditingTenant(null)
            setModalOpen(true)
          }}
        >
          <UserPlus size={16} />
          {t('tenantsAddButton')}
        </Button>
      </div>

      {tenants.length === 0 ? (
        <Card>
          <EmptyState
            title={t('tenantsEmptyTitle')}
            description={t('tenantsEmptyDesc')}
          />
        </Card>
      ) : (
        <div style={tenantsViewStyles.list}>
          {tenants.map((tenant) => (
            <Card key={tenant.id}>
              <div style={tenantsViewStyles.cardHeader}>
                <span style={tenantsViewStyles.tenantName}>{tenant.name}</span>
                <Badge tone={tenant.isActive ? 'success' : 'neutral'}>
                  Room {tenant.roomNumber ?? '-'}
                </Badge>
              </div>

              <div style={tenantsViewStyles.metaRow}>
                <span>{t('tenantPhoneLabel')}</span>
                <span style={tenantsViewStyles.metaValue}>{tenant.phone}</span>
              </div>
              <div style={tenantsViewStyles.metaRow}>
                <span>{t('tenantMonthlyRentLabel')}</span>
                <span style={tenantsViewStyles.metaValue}>
                  {formatCurrency(tenant.monthlyRent, currency)}
                </span>
              </div>
              <div style={tenantsViewStyles.metaRow}>
                <span>{t('dashboardDueOnDay')}</span>
                <span style={tenantsViewStyles.metaValue}>
                  Day {tenant.billingDayOfMonth}
                </span>
              </div>
              <div style={tenantsViewStyles.metaRow}>
                <span>{t('tenantMoveInDateLabel')}</span>
                <span style={tenantsViewStyles.metaValue}>
                  {DateUtil.format(
                    tenant.moveInDate,
                    DATE_TIME_FORMAT.SHORT_DATE,
                  )}
                </span>
              </div>
              <div style={tenantsViewStyles.metaRow}>
                <span>Last Reading</span>
                <span style={tenantsViewStyles.metaValue}>
                  {tenant.lastMeterReading}
                </span>
              </div>

              <div style={tenantsViewStyles.actions}>
                {tenant.isActive ? (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        navigate(`/bills/new?tenantId=${tenant.id}`)
                      }
                    >
                      <FilePlus2 size={14} />
                      {t('tenantBillAction')}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingTenant(tenant)
                        setModalOpen(true)
                      }}
                    >
                      <Pencil size={14} />
                      {tShared('edit')}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        void moveOutTenant({ id: tenant.id })
                      }}
                    >
                      <LogOut size={14} />
                      {t('tenantMoveOutAction')}
                    </Button>
                  </>
                ) : (
                  <Badge tone="neutral">
                    Moved Out{' '}
                    {DateUtil.format(
                      tenant.moveOutDate,
                      DATE_TIME_FORMAT.SHORT_DATE,
                    )}
                  </Badge>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <TenantModal
        isOpen={modalOpen}
        editingTenant={editingTenant}
        rooms={rooms}
        isSaving={isSaving}
        onClose={() => setModalOpen(false)}
        onSubmitTenant={saveTenant}
      />
    </div>
  )
}
