import { createStyles, themeTokens } from 'shared/styles'

export const tenantLoginScreenStyles = createStyles({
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
    maxWidth: '430px',
  },
  title: {
    margin: '0 0 6px',
    fontSize: '22px',
    fontWeight: 800,
    color: themeTokens.text.primary,
  },
  subtitle: {
    margin: '0 0 20px',
    fontSize: '14px',
    color: themeTokens.text.secondary,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  infoBanner: {
    padding: '10px 12px',
    borderRadius: themeTokens.radius.sm,
    backgroundColor: themeTokens.info.light,
    color: themeTokens.info.text,
    fontSize: '13px',
  },
  errorBanner: {
    padding: '10px 12px',
    borderRadius: themeTokens.radius.sm,
    backgroundColor: themeTokens.error.light,
    color: themeTokens.error.text,
    fontSize: '13px',
  },
  footerLink: {
    marginTop: '16px',
    textAlign: 'center',
    fontSize: '13px',
    color: themeTokens.highlight.main,
    fontWeight: 600,
  },
})
