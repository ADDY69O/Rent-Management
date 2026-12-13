import { createStyles, themeTokens } from 'shared/styles'

export const billsViewStyles = createStyles({
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '16px',
  },
  title: {
    margin: '0 0 4px',
    fontSize: '24px',
    fontWeight: 800,
    color: themeTokens.text.primary,
  },
  subtitle: {
    margin: 0,
    fontSize: '14px',
    color: themeTokens.text.secondary,
  },
  filterCard: {
    marginBottom: '16px',
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
    gap: '12px',
    alignItems: 'end',
  },
  summaryBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
    marginBottom: '14px',
    fontSize: '13px',
    color: themeTokens.text.secondary,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  billRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '14px',
  },
  billInfo: {
    minWidth: '240px',
    flex: '1 1 280px',
  },
  billPrimary: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '16px',
    fontWeight: 700,
    color: themeTokens.text.primary,
  },
  billMeta: {
    fontSize: '13px',
    color: themeTokens.text.secondary,
    marginTop: '4px',
    lineHeight: 1.5,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px',
    justifyContent: 'flex-end',
  },
})
