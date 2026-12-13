import { yupResolver } from '@hookform/resolvers/yup'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { ROOM_STATUS, type Room } from 'entities/model/room.model'
import type { CreateTenantPayload, Tenant } from 'entities/model/tenant.model'
import { tenantFormSchema } from 'entities/schema/tenant.schema'
import { useFeaturesTranslation } from 'features/locale'
import { extractApiErrorMessage } from 'shared/api/httpClient'
import {
  Button,
  ImageUpload,
  Input,
  Modal,
  Select,
} from 'shared/components'
import { useSharedTranslation } from 'shared/locale'
import { tenantModalStyles } from './styles'

export interface TenantModalProps {
  isOpen: boolean
  editingTenant: Tenant | null
  rooms: Room[]
  isSaving: boolean
  onClose: () => void
  onSubmitTenant: (payload: CreateTenantPayload) => Promise<Tenant>
}

export function TenantModal({
  isOpen,
  editingTenant,
  rooms,
  isSaving,
  onClose,
  onSubmitTenant,
}: TenantModalProps) {
  const { t } = useFeaturesTranslation()
  const { t: tShared } = useSharedTranslation()
  const [errorMsg, setErrorMsg] = useState('')
  const [initialPhoto, setInitialPhoto] = useState('')
  const [kycUrl, setKycUrl] = useState('')

  const vacantRooms = rooms.filter((r) => r.status === ROOM_STATUS.VACANT)
  const roomOptions = (editingTenant ? rooms : vacantRooms).map((r) => ({
    value: r.id,
    label: `Room ${r.roomNumber}`,
  }))

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateTenantPayload>({
    resolver: yupResolver(tenantFormSchema) as never,
  })

  const selectedRoomId = watch('roomId')

  useEffect(() => {
    if (editingTenant) {
      reset({
        name: editingTenant.name,
        phone: editingTenant.phone,
        email: editingTenant.email,
        roomId: editingTenant.roomId,
        billingDayOfMonth: editingTenant.billingDayOfMonth,
        monthlyRent: editingTenant.monthlyRent,
        electricityRatePerUnit: editingTenant.electricityRatePerUnit,
        securityDeposit: editingTenant.securityDeposit,
        moveInDate: editingTenant.moveInDate.slice(0, 10),
        initialMeterReading: editingTenant.lastMeterReading,
        notes: editingTenant.notes,
      })
      setInitialPhoto(editingTenant.lastMeterPhotoUrl)
      setKycUrl(editingTenant.kycDocumentUrl)
    } else {
      const firstVacant = rooms.find((r) => r.status === ROOM_STATUS.VACANT)
      reset({
        name: '',
        phone: '',
        email: '',
        roomId: firstVacant?.id ?? '',
        billingDayOfMonth: new Date().getDate(),
        monthlyRent: firstVacant?.baseRent ?? 0,
        electricityRatePerUnit: firstVacant?.electricityRatePerUnit ?? 8,
        securityDeposit: 0,
        moveInDate: new Date().toISOString().slice(0, 10),
        initialMeterReading: 0,
        notes: '',
      })
      setInitialPhoto('')
      setKycUrl('')
    }
    setErrorMsg('')
  }, [editingTenant, isOpen, reset, rooms])

  useEffect(() => {
    if (!editingTenant && selectedRoomId) {
      const found = rooms.find((r) => r.id === selectedRoomId)
      if (found) {
        setValue('monthlyRent', found.baseRent)
        setValue('electricityRatePerUnit', found.electricityRatePerUnit)
      }
    }
  }, [selectedRoomId, editingTenant, rooms, setValue])

  const onSubmit = async (values: CreateTenantPayload) => {
    setErrorMsg('')
    try {
      await onSubmitTenant({
        ...values,
        email: values.email?.trim() ? values.email.trim() : undefined,
        id: editingTenant?.id,
        initialMeterPhotoUrl: initialPhoto,
        kycDocumentUrl: kycUrl,
      })
      onClose()
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err))
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title={editingTenant ? t('tenantsEditTitle') : t('tenantsCreateTitle')}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          void handleSubmit(onSubmit)(e)
        }}
        style={tenantModalStyles.form}
      >
        <div style={tenantModalStyles.row}>
          <Input
            label={t('tenantNameLabel')}
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label={t('tenantPhoneLabel')}
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>

        <div style={tenantModalStyles.row}>
          <Input
            label={t('tenantEmailLabel')}
            type="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Select
            label={t('tenantRoomLabel')}
            options={roomOptions}
            disabled={Boolean(editingTenant)}
            error={errors.roomId?.message}
            {...register('roomId')}
          />
        </div>

        <div style={tenantModalStyles.row}>
          <Input
            label={t('tenantBillingDayLabel')}
            type="number"
            min={1}
            max={31}
            error={errors.billingDayOfMonth?.message}
            {...register('billingDayOfMonth')}
          />
          <Input
            label={t('tenantMoveInDateLabel')}
            type="date"
            disabled={Boolean(editingTenant)}
            error={errors.moveInDate?.message}
            {...register('moveInDate')}
          />
        </div>

        <div style={tenantModalStyles.row}>
          <Input
            label={t('tenantMonthlyRentLabel')}
            type="number"
            step="any"
            error={errors.monthlyRent?.message}
            {...register('monthlyRent')}
          />
          <Input
            label={t('tenantElecRateLabel')}
            type="number"
            step="any"
            error={errors.electricityRatePerUnit?.message}
            {...register('electricityRatePerUnit')}
          />
        </div>

        <div style={tenantModalStyles.row}>
          <Input
            label={t('tenantDepositLabel')}
            type="number"
            step="any"
            error={errors.securityDeposit?.message}
            {...register('securityDeposit')}
          />
          {!editingTenant ? (
            <Input
              label={t('tenantInitialMeterLabel')}
              type="number"
              step="any"
              error={errors.initialMeterReading?.message}
              {...register('initialMeterReading')}
            />
          ) : null}
        </div>

        {!editingTenant ? (
          <ImageUpload
            label={t('tenantInitialMeterPhotoLabel')}
            category="meter"
            value={initialPhoto}
            onChange={setInitialPhoto}
          />
        ) : null}

        <ImageUpload
          label={t('tenantKycLabel')}
          category="kyc"
          value={kycUrl}
          onChange={setKycUrl}
        />

        {errorMsg ? (
          <div style={tenantModalStyles.errorBanner}>{errorMsg}</div>
        ) : null}

        <div style={tenantModalStyles.actions}>
          <Button type="button" variant="secondary" onClick={onClose}>
            {tShared('cancel')}
          </Button>
          <Button type="submit" disabled={isSaving}>
            {tShared('save')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
