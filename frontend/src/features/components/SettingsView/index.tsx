import { yupResolver } from '@hookform/resolvers/yup'
import { Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { UpdateSettingsPayload } from 'entities/model/settings.model'
import { settingsFormSchema } from 'entities/schema/settings.schema'
import { useSettingsState } from 'entities/state/settings.state'
import { useFeaturesTranslation } from 'features/locale'
import {
  Button,
  Card,
  ImageLightbox,
  ImageUpload,
  Input,
  Spinner,
} from 'shared/components'
import { useSharedTranslation } from 'shared/locale'
import { resolveAssetUrl } from 'shared/utils/format.util'
import { settingsViewStyles } from './styles'

export function SettingsView() {
  const { t } = useFeaturesTranslation()
  const { t: tShared } = useSharedTranslation()
  const { settings, isLoading, isSaving, updateSettings } = useSettingsState()
  const [isEditing, setIsEditing] = useState(false)
  const [qrUrl, setQrUrl] = useState('')
  const [savedBanner, setSavedBanner] = useState(false)
  const [isQrLightboxOpen, setIsQrLightboxOpen] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateSettingsPayload>({
    resolver: yupResolver(settingsFormSchema) as never,
  })

  useEffect(() => {
    if (settings) {
      reset({
        houseName: settings.houseName,
        addressLine1: settings.addressLine1,
        addressLine2: settings.addressLine2,
        city: settings.city,
        pincode: settings.pincode,
        ownerName: settings.ownerName,
        contactPhone: settings.contactPhone,
        upiId: settings.upiId,
        reminderEmail: settings.reminderEmail,
        overdueReminderDays: settings.overdueReminderDays,
        currencySymbol: settings.currencySymbol,
      })
      setQrUrl(settings.globalQrImageUrl)
    }
  }, [settings, reset])

  if (isLoading || !settings) {
    return <Spinner />
  }

  const onSubmit = async (values: UpdateSettingsPayload) => {
    setSavedBanner(false)
    await updateSettings({ ...values, globalQrImageUrl: qrUrl })
    setSavedBanner(true)
    setIsEditing(false)
  }

  const fullAddress = [
    settings.addressLine1,
    settings.addressLine2,
    [settings.city, settings.pincode].filter(Boolean).join(' - '),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div>
      <div style={settingsViewStyles.headerRow}>
        <div>
          <h1 style={settingsViewStyles.title}>{t('settingsTitle')}</h1>
          <p style={settingsViewStyles.subtitle}>{t('settingsSubtitle')}</p>
        </div>
        {!isEditing ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setSavedBanner(false)
              setIsEditing(true)
            }}
          >
            <Pencil size={15} />
            {t('settingsEditButton')}
          </Button>
        ) : null}
      </div>

      <Card>
        {savedBanner ? (
          <div
            style={{
              ...settingsViewStyles.successBanner,
              marginBottom: '16px',
            }}
          >
            {t('settingsSaveSuccess')}
          </div>
        ) : null}

        {!isEditing ? (
          <div style={settingsViewStyles.viewContainer}>
            <div style={settingsViewStyles.viewRow}>
              <span style={settingsViewStyles.viewLabel}>
                {t('settingsHouseName')}
              </span>
              <span style={settingsViewStyles.viewValue}>
                {settings.houseName || '-'}
              </span>
            </div>
            <div style={settingsViewStyles.viewRow}>
              <span style={settingsViewStyles.viewLabel}>Address</span>
              <span style={settingsViewStyles.viewValue}>
                {fullAddress || '-'}
              </span>
            </div>
            <div style={settingsViewStyles.viewRow}>
              <span style={settingsViewStyles.viewLabel}>
                {t('settingsOwnerName')}
              </span>
              <span style={settingsViewStyles.viewValue}>
                {settings.ownerName || '-'}
              </span>
            </div>
            <div style={settingsViewStyles.viewRow}>
              <span style={settingsViewStyles.viewLabel}>
                {t('settingsPhone')}
              </span>
              <span style={settingsViewStyles.viewValue}>
                {settings.contactPhone || '-'}
              </span>
            </div>
            <div style={settingsViewStyles.viewRow}>
              <span style={settingsViewStyles.viewLabel}>
                {t('settingsGlobalQr')}
              </span>
              {settings.globalQrImageUrl ? (
                <img
                  src={resolveAssetUrl(settings.globalQrImageUrl)}
                  alt={t('settingsGlobalQr')}
                  style={settingsViewStyles.qrPreview}
                  onClick={() => setIsQrLightboxOpen(true)}
                />
              ) : (
                <span style={settingsViewStyles.viewValue}>-</span>
              )}
            </div>
            <div style={settingsViewStyles.viewRow}>
              <span style={settingsViewStyles.viewLabel}>
                {t('settingsUpiId')}
              </span>
              <span style={settingsViewStyles.viewValue}>
                {settings.upiId || '-'}
              </span>
            </div>
            <div style={settingsViewStyles.viewRow}>
              <span style={settingsViewStyles.viewLabel}>
                {t('settingsCurrency')}
              </span>
              <span style={settingsViewStyles.viewValue}>
                {settings.currencySymbol || 'Rs'}
              </span>
            </div>
            <div style={settingsViewStyles.viewRow}>
              <span style={settingsViewStyles.viewLabel}>
                {t('settingsReminderEmail')}
              </span>
              <span style={settingsViewStyles.viewValue}>
                {settings.reminderEmail || '-'}
              </span>
            </div>
            <div style={settingsViewStyles.viewRow}>
              <span style={settingsViewStyles.viewLabel}>
                {t('settingsOverdueDays')}
              </span>
              <span style={settingsViewStyles.viewValue}>
                {settings.overdueReminderDays} days
              </span>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              void handleSubmit(onSubmit)(e)
            }}
            style={settingsViewStyles.form}
          >
            <Input
              label={t('settingsHouseName')}
              error={errors.houseName?.message}
              {...register('houseName')}
            />

            <div style={settingsViewStyles.row}>
              <Input
                label={t('settingsAddress1')}
                {...register('addressLine1')}
              />
              <Input
                label={t('settingsAddress2')}
                {...register('addressLine2')}
              />
            </div>

            <div style={settingsViewStyles.row}>
              <Input label={t('settingsCity')} {...register('city')} />
              <Input label={t('settingsPincode')} {...register('pincode')} />
            </div>

            <div style={settingsViewStyles.row}>
              <Input
                label={t('settingsOwnerName')}
                {...register('ownerName')}
              />
              <Input
                label={t('settingsPhone')}
                {...register('contactPhone')}
              />
            </div>

            <ImageUpload
              label={t('settingsGlobalQr')}
              category="qr"
              value={qrUrl}
              onChange={setQrUrl}
            />

            <div style={settingsViewStyles.row}>
              <Input label={t('settingsUpiId')} {...register('upiId')} />
              <Input
                label={t('settingsCurrency')}
                {...register('currencySymbol')}
              />
            </div>

            <div style={settingsViewStyles.row}>
              <Input
                label={t('settingsReminderEmail')}
                type="email"
                error={errors.reminderEmail?.message}
                {...register('reminderEmail')}
              />
              <Input
                label={t('settingsOverdueDays')}
                type="number"
                min={1}
                max={30}
                {...register('overdueReminderDays')}
              />
            </div>

            <div style={settingsViewStyles.actions}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsEditing(false)}
              >
                {tShared('cancel')}
              </Button>
              <Button type="submit" disabled={isSaving}>
                {tShared('save')}
              </Button>
            </div>
          </form>
        )}
      </Card>

      <ImageLightbox
        src={
          isQrLightboxOpen && settings.globalQrImageUrl
            ? resolveAssetUrl(settings.globalQrImageUrl)
            : null
        }
        alt={t('settingsGlobalQr')}
        onClose={() => setIsQrLightboxOpen(false)}
      />
    </div>
  )
}
