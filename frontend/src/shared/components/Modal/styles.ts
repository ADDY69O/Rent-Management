import { createStyles, themeTokens } from 'shared/styles'

export const modalStyles = createStyles({
  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    zIndex: 50,
  },
  dialog: {
    width: '100%',
    maxWidth: '540px',
    maxHeight: '90vh',
    overflowY: 'auto',
    backgroundColor: themeTokens.background.default,
    borderRadius: themeTokens.radius.lg,
    border: `1px solid ${themeTokens.border.main}`,
    boxShadow: themeTokens.shadow.md,
    padding: '22px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
  },
  title: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 700,
    color: themeTokens.text.primary,
  },
})
