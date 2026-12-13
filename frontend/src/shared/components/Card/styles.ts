import { createStyles, themeTokens } from 'shared/styles'

export const cardStyles = createStyles({
  card: {
    backgroundColor: themeTokens.background.default,
    border: `1px solid ${themeTokens.border.main}`,
    borderRadius: themeTokens.radius.md,
    boxShadow: themeTokens.shadow.sm,
    padding: '20px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '14px',
  },
  title: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 700,
    color: themeTokens.text.primary,
  },
})
