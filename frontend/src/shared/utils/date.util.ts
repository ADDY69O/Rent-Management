export const DATE_TIME_FORMAT = {
  SHORT_DATE: 'short-date',
  LONG_DATE: 'long-date',
  INPUT_DATE: 'input-date',
} as const

export type DateTimeFormatType =
  (typeof DATE_TIME_FORMAT)[keyof typeof DATE_TIME_FORMAT]

export const DateUtil = {
  format(
    isoString: string | null | undefined,
    formatType: DateTimeFormatType = DATE_TIME_FORMAT.SHORT_DATE,
  ): string {
    if (!isoString) {
      return '-'
    }
    const date = new Date(isoString)
    if (Number.isNaN(date.getTime())) {
      return '-'
    }
    if (formatType === DATE_TIME_FORMAT.INPUT_DATE) {
      return date.toISOString().slice(0, 10)
    }
    if (formatType === DATE_TIME_FORMAT.LONG_DATE) {
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    }
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
    })
  },
}
