import { createStyles, themeTokens } from 'shared/styles'

export const selectStyles = createStyles({
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    width: '100%',
  },
  label: {
    fontSize: '13px',
    fontWeight: 600,
    color: themeTokens.text.secondary,
  },
  select: {
    width: '100%',
    padding: '9px 12px',
    fontSize: '14px',
    borderRadius: themeTokens.radius.sm,
    border: `1px solid ${themeTokens.border.dark}`,
    backgroundColor: themeTokens.background.default,
    color: themeTokens.text.primary,
    outline: 'none',
  },
  errorText: {
    fontSize: '12px',
    color: themeTokens.error.text,
  },
})
