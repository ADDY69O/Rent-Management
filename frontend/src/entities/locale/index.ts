import { entitiesEnLocale, type EntitiesLocaleKey } from './en'

export function useEntitiesTranslation() {
  return {
    t: (key: EntitiesLocaleKey): string => entitiesEnLocale[key],
  }
}
