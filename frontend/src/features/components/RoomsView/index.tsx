import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useEntitiesTranslation } from 'entities/locale'
import { ROOM_STATUS, type Room } from 'entities/model/room.model'
import { useSettingsQuery } from 'entities/query/settings.query'
import { useRoomsState } from 'entities/state/rooms.state'
import { useFeaturesTranslation } from 'features/locale'
import { Badge, Button, Card, EmptyState, Spinner } from 'shared/components'
import { useSharedTranslation } from 'shared/locale'
import { formatCurrency } from 'shared/utils/format.util'
import { RoomModal } from './RoomModal'
import { roomsViewStyles } from './styles'

export function RoomsView() {
  const { t } = useFeaturesTranslation()
  const { t: tEntities } = useEntitiesTranslation()
  const { t: tShared } = useSharedTranslation()
  const { rooms, isLoading, isSaving, saveRoom, deleteRoom } = useRoomsState()
  const { settings } = useSettingsQuery()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)

  if (isLoading) {
    return <Spinner />
  }

  const currency = settings?.currencySymbol ?? '₹'

  const handleOpenCreate = () => {
    setEditingRoom(null)
    setModalOpen(true)
  }

  const handleOpenEdit = (room: Room) => {
    setEditingRoom(room)
    setModalOpen(true)
  }

  const handleDelete = async (room: Room) => {
    if (!window.confirm(t('roomDeleteConfirm'))) {
      return
    }
    await deleteRoom(room.id)
  }

  return (
    <div>
      <div style={roomsViewStyles.headerRow}>
        <div>
          <h1 style={roomsViewStyles.title}>{t('roomsTitle')}</h1>
          <p style={roomsViewStyles.subtitle}>{t('roomsSubtitle')}</p>
        </div>
        <Button type="button" onClick={handleOpenCreate}>
          <Plus size={16} />
          {t('roomsAddButton')}
        </Button>
      </div>

      {rooms.length === 0 ? (
        <Card>
          <EmptyState
            title={t('roomsEmptyTitle')}
            description={t('roomsEmptyDesc')}
            action={
              <Button type="button" onClick={handleOpenCreate}>
                {t('roomsAddButton')}
              </Button>
            }
          />
        </Card>
      ) : (
        <div style={roomsViewStyles.grid}>
          {rooms.map((room) => (
            <Card key={room.id}>
              <div style={roomsViewStyles.roomHeader}>
                <span style={roomsViewStyles.roomNumber}>
                  Room {room.roomNumber}
                </span>
                <Badge
                  tone={
                    room.status === ROOM_STATUS.OCCUPIED ? 'info' : 'success'
                  }
                >
                  {room.status === ROOM_STATUS.OCCUPIED
                    ? tEntities('statusOccupied')
                    : tEntities('statusVacant')}
                </Badge>
              </div>

              {room.floor ? (
                <div style={roomsViewStyles.metaRow}>
                  <span>{t('roomFloorLabel')}</span>
                  <span style={roomsViewStyles.metaValue}>{room.floor}</span>
                </div>
              ) : null}

              <div style={roomsViewStyles.metaRow}>
                <span>{t('roomBaseRentLabel')}</span>
                <span style={roomsViewStyles.metaValue}>
                  {formatCurrency(room.baseRent, currency)}
                </span>
              </div>

              <div style={roomsViewStyles.metaRow}>
                <span>{t('roomElecRateLabel')}</span>
                <span style={roomsViewStyles.metaValue}>
                  {formatCurrency(room.electricityRatePerUnit, currency)} / unit
                </span>
              </div>

              <div style={roomsViewStyles.cardActions}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleOpenEdit(room)}
                >
                  <Pencil size={14} />
                  {tShared('edit')}
                </Button>
                {room.status === ROOM_STATUS.VACANT ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      void handleDelete(room)
                    }}
                  >
                    <Trash2 size={14} />
                    {tShared('delete')}
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      <RoomModal
        isOpen={modalOpen}
        editingRoom={editingRoom}
        isSaving={isSaving}
        onClose={() => setModalOpen(false)}
        onSubmitRoom={saveRoom}
      />
    </div>
  )
}
