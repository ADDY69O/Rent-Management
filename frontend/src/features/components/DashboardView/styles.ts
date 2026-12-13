import { createStyles, themeTokens } from 'shared/styles'

export const dashboardViewStyles = createStyles({
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '22px',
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
  noticeBanner: {
    marginBottom: '18px',
    padding: '10px 14px',
    borderRadius: themeTokens.radius.sm,
    backgroundColor: themeTokens.info.light,
    color: themeTokens.info.text,
    fontSize: '13px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statLabel: {
    fontSize: '13px',
    fontWeight: 600,
    color: themeTokens.text.secondary,
    marginBottom: '6px',
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 800,
    color: themeTokens.text.primary,
  },
  twoColGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
    gap: '20px',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  listItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '12px',
    borderRadius: themeTokens.radius.sm,
    border: `1px solid ${themeTokens.border.main}`,
    backgroundColor: themeTokens.background.paper,
  },
  itemPrimary: {
    fontSize: '14px',
    fontWeight: 700,
    color: themeTokens.text.primary,
  },
  itemSecondary: {
    fontSize: '12px',
    color: themeTokens.text.secondary,
    marginTop: '2px',
  },
  itemRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
})
