import { createStyles, themeTokens } from 'shared/styles'

export const roomsViewStyles = createStyles({
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '20px',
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
    gap: '16px',
  },
  roomHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '12px',
  },
  roomNumber: {
    fontSize: '18px',
    fontWeight: 800,
    color: themeTokens.text.primary,
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: themeTokens.text.secondary,
    marginBottom: '6px',
  },
  metaValue: {
    fontWeight: 600,
    color: themeTokens.text.primary,
  },
  cardActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '14px',
    paddingTop: '12px',
    borderTop: `1px solid ${themeTokens.border.main}`,
  },
})
