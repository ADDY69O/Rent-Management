import { featuresEnLocale, type FeaturesLocaleKey } from './en'

export function useFeaturesTranslation() {
  return {
    t: (key: FeaturesLocaleKey): string => featuresEnLocale[key],
  }
}
