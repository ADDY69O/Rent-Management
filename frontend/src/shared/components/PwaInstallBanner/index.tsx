import { Download, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSharedTranslation } from 'shared/locale'
import { Button } from '../Button'
import { pwaInstallBannerStyles } from './styles'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_STORAGE_KEY = 'rent_mgmt_pwa_dismissed'

export function PwaInstallBanner() {
  const { t } = useSharedTranslation()
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [showIosTip, setShowIosTip] = useState(false)
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem(DISMISS_STORAGE_KEY) === 'true',
  )

  useEffect(() => {
    const isStandalone = window.matchMedia(
      '(display-mode: standalone)',
    ).matches
    if (isStandalone) {
      return
    }

    const ua = window.navigator.userAgent.toLowerCase()
    const isIos = /iphone|ipad|ipod/.test(ua)
    if (isIos) {
      setShowIosTip(true)
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault()
      setDeferredPrompt(event as BeforeInstallPromptEvent)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt,
      )
    }
  }, [])

  if (dismissed || (!deferredPrompt && !showIosTip)) {
    return null
  }

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_STORAGE_KEY, 'true')
    setDismissed(true)
  }

  const handleInstall = async () => {
    if (!deferredPrompt) {
      return
    }
    await deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
    setDismissed(true)
  }

  return (
    <div style={pwaInstallBannerStyles.banner}>
      <div style={pwaInstallBannerStyles.textCol}>
        <span style={pwaInstallBannerStyles.title}>{t('pwaInstallTitle')}</span>
        <span style={pwaInstallBannerStyles.desc}>
          {deferredPrompt ? t('pwaInstallDesc') : t('pwaInstallIosTip')}
        </span>
      </div>
      <div style={pwaInstallBannerStyles.actions}>
        {deferredPrompt ? (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              void handleInstall()
            }}
          >
            <Download size={14} />
            {t('pwaInstallAction')}
          </Button>
        ) : null}
        <Button type="button" variant="ghost" size="sm" onClick={handleDismiss}>
          <X size={15} />
        </Button>
      </div>
    </div>
  )
}
