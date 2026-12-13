import { createStyles, themeTokens } from 'shared/styles'

export const buttonStyles = createStyles({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    borderRadius: themeTokens.radius.sm,
    fontWeight: 600,
    cursor: 'pointer',
    border: '1px solid transparent',
    transition: 'opacity 0.15s ease, background-color 0.15s ease',
    whiteSpace: 'nowrap',
  },
  sizeSm: {
    padding: '6px 12px',
    fontSize: '13px',
  },
  sizeMd: {
    padding: '9px 16px',
    fontSize: '14px',
  },
  sizeLg: {
    padding: '12px 20px',
    fontSize: '15px',
  },
  primary: {
    backgroundColor: themeTokens.highlight.main,
    color: themeTokens.highlight.contrast,
  },
  secondary: {
    backgroundColor: themeTokens.background.default,
    color: themeTokens.text.primary,
    borderColor: themeTokens.border.dark,
  },
  danger: {
    backgroundColor: themeTokens.error.main,
    color: themeTokens.highlight.contrast,
  },
  ghost: {
    backgroundColor: 'transparent',
    color: themeTokens.text.secondary,
  },
  disabled: {
    opacity: 0.55,
    cursor: 'not-allowed',
  },
  fullWidth: {
    width: '100%',
  },
})
