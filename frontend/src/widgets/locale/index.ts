import { widgetsEnLocale, type WidgetsLocaleKey } from './en'

export function useWidgetsTranslation() {
  return {
    t: (key: WidgetsLocaleKey): string => widgetsEnLocale[key],
  }
}
