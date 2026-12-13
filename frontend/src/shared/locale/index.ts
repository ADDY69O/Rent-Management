import { sharedEnLocale, type SharedLocaleKey } from './en'

export function useSharedTranslation() {
  return {
    t: (key: SharedLocaleKey): string => sharedEnLocale[key],
  }
}
