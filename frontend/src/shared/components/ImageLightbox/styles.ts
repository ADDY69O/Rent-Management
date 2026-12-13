import { createStyles, themeTokens } from 'shared/styles'

export const imageLightboxStyles = createStyles({
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    zIndex: 100,
  },
  topBar: {
    width: '100%',
    maxWidth: '960px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '12px',
    color: '#ffffff',
  },
  caption: {
    fontSize: '15px',
    fontWeight: 600,
  },
  closeButton: {
    backgroundColor: themeTokens.background.default,
    color: themeTokens.text.primary,
    border: 'none',
    borderRadius: themeTokens.radius.sm,
    padding: '6px 10px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontWeight: 600,
  },
  fullImage: {
    maxWidth: '95vw',
    maxHeight: '82vh',
    objectFit: 'contain',
    borderRadius: themeTokens.radius.md,
    boxShadow: themeTokens.shadow.md,
  },
})
