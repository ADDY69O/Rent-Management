import { createStyles, themeTokens } from 'shared/styles'

export const emptyStateStyles = createStyles({
  container: {
    textAlign: 'center',
    padding: '36px 20px',
    color: themeTokens.text.secondary,
  },
  title: {
    margin: '0 0 6px',
    fontSize: '16px',
    fontWeight: 600,
    color: themeTokens.text.primary,
  },
  description: {
    margin: '0 0 16px',
    fontSize: '14px',
    color: themeTokens.text.tertiary,
  },
})
