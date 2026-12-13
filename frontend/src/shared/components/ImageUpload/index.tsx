import { Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { httpClient } from 'shared/api/httpClient'
import { useSharedTranslation } from 'shared/locale'
import { resolveAssetUrl } from 'shared/utils/format.util'
import { Button } from '../Button'
import { ImageLightbox } from '../ImageLightbox'
import { imageUploadStyles } from './styles'

export interface ImageUploadProps {
  label: string
  category: 'meter' | 'qr' | 'kyc'
  value: string
  onChange: (url: string) => void
}

export function ImageUpload({
  label,
  category,
  value,
  onChange,
}: ImageUploadProps) {
  const { t } = useSharedTranslation()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const handleFileChange = async (file: File | undefined) => {
    if (!file) {
      return
    }
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const response = await httpClient.post<{ url: string }>(
        `/uploads/${category}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      )
      onChange(response.data.url)
    } finally {
      setIsUploading(false)
    }
  }

  const resolvedUrl = resolveAssetUrl(value)

  return (
    <div style={imageUploadStyles.wrapper}>
      <span style={imageUploadStyles.label}>{label}</span>
      <div style={imageUploadStyles.previewBox}>
        {resolvedUrl ? (
          <img
            src={resolvedUrl}
            alt={label}
            style={imageUploadStyles.thumbnail}
            onClick={() => setIsPreviewOpen(true)}
          />
        ) : (
          <span style={imageUploadStyles.placeholder}>
            {t('noImageSelected')}
          </span>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          style={imageUploadStyles.hiddenInput}
          onChange={(e) => {
            void handleFileChange(e.target.files?.[0])
          }}
        />
        <div style={imageUploadStyles.actions}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={14} />
            {isUploading
              ? t('uploadingImage')
              : value
                ? t('changeImage')
                : t('uploadImage')}
          </Button>
          {value ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange('')}
            >
              <Trash2 size={14} />
            </Button>
          ) : null}
        </div>
      </div>

      <ImageLightbox
        src={isPreviewOpen ? resolvedUrl : null}
        alt={label}
        onClose={() => setIsPreviewOpen(false)}
      />
    </div>
  )
}
