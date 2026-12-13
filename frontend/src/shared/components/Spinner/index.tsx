import { useSharedTranslation } from 'shared/locale'
import { spinnerStyles } from './styles'

export interface SpinnerProps {
  label?: string
}

export function Spinner({ label }: SpinnerProps) {
  const { t } = useSharedTranslation()
  return <div style={spinnerStyles.wrapper}>{label ?? t('loading')}</div>
}
