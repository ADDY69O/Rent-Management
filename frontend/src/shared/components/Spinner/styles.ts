import { createStyles, themeTokens } from 'shared/styles'

export const spinnerStyles = createStyles({
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px',
    color: themeTokens.text.secondary,
    fontSize: '14px',
  },
})
