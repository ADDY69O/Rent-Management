import { yupResolver } from '@hookform/resolvers/yup'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  defaultRoomFormValues,
  type CreateRoomPayload,
  type Room,
} from 'entities/model/room.model'
import { roomFormSchema } from 'entities/schema/room.schema'
import { useFeaturesTranslation } from 'features/locale'
import { extractApiErrorMessage } from 'shared/api/httpClient'
import { Button, Input, Modal } from 'shared/components'
import { useSharedTranslation } from 'shared/locale'
import { roomModalStyles } from './styles'

export interface RoomModalProps {
  isOpen: boolean
  editingRoom: Room | null
  isSaving: boolean
  onClose: () => void
  onSubmitRoom: (payload: CreateRoomPayload) => Promise<Room>
}

export function RoomModal({
  isOpen,
  editingRoom,
  isSaving,
  onClose,
  onSubmitRoom,
}: RoomModalProps) {
  const { t } = useFeaturesTranslation()
  const { t: tShared } = useSharedTranslation()
  const [errorMsg, setErrorMsg] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateRoomPayload>({
    resolver: yupResolver(roomFormSchema) as never,
    defaultValues: defaultRoomFormValues,
  })

  useEffect(() => {
    if (editingRoom) {
      reset({
        roomNumber: editingRoom.roomNumber,
        floor: editingRoom.floor,
        baseRent: editingRoom.baseRent,
        electricityRatePerUnit: editingRoom.electricityRatePerUnit,
        notes: editingRoom.notes,
      })
    } else {
      reset(defaultRoomFormValues)
    }
    setErrorMsg('')
  }, [editingRoom, isOpen, reset])

  const onSubmit = async (values: CreateRoomPayload) => {
    setErrorMsg('')
    try {
      await onSubmitRoom({
        ...values,
        id: editingRoom?.id,
      })
      onClose()
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err))
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title={editingRoom ? t('roomsEditTitle') : t('roomsCreateTitle')}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          void handleSubmit(onSubmit)(e)
        }}
        style={roomModalStyles.form}
      >
        <div style={roomModalStyles.row}>
          <Input
            label={t('roomNumberLabel')}
            error={errors.roomNumber?.message}
            {...register('roomNumber')}
          />
          <Input
            label={t('roomFloorLabel')}
            error={errors.floor?.message}
            {...register('floor')}
          />
        </div>

        <div style={roomModalStyles.row}>
          <Input
            label={t('roomBaseRentLabel')}
            type="number"
            step="any"
            error={errors.baseRent?.message}
            {...register('baseRent')}
          />
          <Input
            label={t('roomElecRateLabel')}
            type="number"
            step="any"
            error={errors.electricityRatePerUnit?.message}
            {...register('electricityRatePerUnit')}
          />
        </div>

        <Input
          label={t('roomNotesLabel')}
          error={errors.notes?.message}
          {...register('notes')}
        />

        {errorMsg ? (
          <div style={roomModalStyles.errorBanner}>{errorMsg}</div>
        ) : null}

        <div style={roomModalStyles.actions}>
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
