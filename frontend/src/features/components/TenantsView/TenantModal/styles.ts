import { createStyles, themeTokens } from 'shared/styles'

export const tenantModalStyles = createStyles({
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '8px',
  },
  errorBanner: {
    padding: '10px 12px',
    borderRadius: themeTokens.radius.sm,
    backgroundColor: themeTokens.error.light,
    color: themeTokens.error.text,
    fontSize: '13px',
  },
})
