import { createStyles, themeTokens } from 'shared/styles'

export const authScreenStyles = createStyles({
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    backgroundColor: themeTokens.background.paper,
  },
  card: {
    width: '100%',
    maxWidth: '420px',
  },
  title: {
    margin: '0 0 6px',
    fontSize: '22px',
    fontWeight: 800,
    color: themeTokens.text.primary,
  },
  subtitle: {
    margin: '0 0 22px',
    fontSize: '14px',
    color: themeTokens.text.secondary,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  errorBanner: {
    padding: '10px 12px',
    borderRadius: themeTokens.radius.sm,
    backgroundColor: themeTokens.error.light,
    color: themeTokens.error.text,
    fontSize: '13px',
  },
})
