import { createStyles, themeTokens } from 'shared/styles'

export const badgeStyles = createStyles({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '3px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 600,
  },
  success: {
    backgroundColor: themeTokens.success.light,
    color: themeTokens.success.text,
  },
  warning: {
    backgroundColor: themeTokens.warning.light,
    color: themeTokens.warning.text,
  },
  error: {
    backgroundColor: themeTokens.error.light,
    color: themeTokens.error.text,
  },
  info: {
    backgroundColor: themeTokens.info.light,
    color: themeTokens.info.text,
  },
  neutral: {
    backgroundColor: themeTokens.state.hover,
    color: themeTokens.text.secondary,
  },
})
