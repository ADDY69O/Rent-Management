import { createStyles, themeTokens } from 'shared/styles'

export const breadcrumbsStyles = createStyles({
  nav: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '14px',
    fontSize: '13px',
    color: themeTokens.text.tertiary,
  },
  link: {
    color: themeTokens.text.secondary,
    fontWeight: 500,
  },
  current: {
    color: themeTokens.text.primary,
    fontWeight: 600,
  },
})
