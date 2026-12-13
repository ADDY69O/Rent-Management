import { X } from 'lucide-react'
import { useSharedTranslation } from 'shared/locale'
import { imageLightboxStyles } from './styles'

export interface ImageLightboxProps {
  src: string | null
  alt?: string
  onClose: () => void
}

export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const { t } = useSharedTranslation()

  if (!src) {
    return null
  }

  return (
    <div style={imageLightboxStyles.overlay} onClick={onClose}>
      <div
        style={imageLightboxStyles.topBar}
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        <span style={imageLightboxStyles.caption}>{alt ?? ''}</span>
        <button
          type="button"
          style={imageLightboxStyles.closeButton}
          onClick={onClose}
        >
          <X size={16} />
          <span>{t('close')}</span>
        </button>
      </div>
      <img
        src={src}
        alt={alt ?? ''}
        style={imageLightboxStyles.fullImage}
        onClick={(e) => {
          e.stopPropagation()
        }}
      />
    </div>
  )
}
