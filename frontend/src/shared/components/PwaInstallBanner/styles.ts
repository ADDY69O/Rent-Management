import { createStyles, themeTokens } from 'shared/styles'

export const pwaInstallBannerStyles = createStyles({
  banner: {
    position: 'fixed',
    bottom: '16px',
    right: '16px',
    left: '16px',
    maxWidth: '420px',
    marginLeft: 'auto',
    backgroundColor: themeTokens.background.default,
    border: `1px solid ${themeTokens.border.dark}`,
    borderRadius: themeTokens.radius.md,
    boxShadow: themeTokens.shadow.md,
    padding: '14px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    zIndex: 60,
  },
  textCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  title: {
    fontSize: '14px',
    fontWeight: 700,
    color: themeTokens.text.primary,
  },
  desc: {
    fontSize: '12px',
    color: themeTokens.text.secondary,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexShrink: 0,
  },
})
