import { createStyles, themeTokens } from 'shared/styles'

export const tenantPortalViewStyles = createStyles({
  page: {
    minHeight: '100vh',
    backgroundColor: themeTokens.background.paper,
    padding: '24px 16px',
  },
  container: {
    maxWidth: '960px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '12px',
  },
  title: {
    margin: '0 0 4px',
    fontSize: '22px',
    fontWeight: 800,
    color: themeTokens.text.primary,
  },
  subtitle: {
    margin: 0,
    fontSize: '13px',
    color: themeTokens.text.secondary,
  },
  topActions: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
    gap: '14px',
  },
  statLabel: {
    fontSize: '12px',
    fontWeight: 600,
    color: themeTokens.text.secondary,
    marginBottom: '6px',
  },
  statValue: {
    fontSize: '20px',
    fontWeight: 800,
    color: themeTokens.text.primary,
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
    gap: '12px',
  },
  detailItem: {
    padding: '10px 12px',
    borderRadius: themeTokens.radius.sm,
    backgroundColor: themeTokens.background.paper,
    border: `1px solid ${themeTokens.border.main}`,
  },
  detailLabel: {
    fontSize: '12px',
    color: themeTokens.text.tertiary,
    marginBottom: '4px',
  },
  detailValue: {
    fontSize: '14px',
    fontWeight: 700,
    color: themeTokens.text.primary,
  },
  filterRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '12px',
    marginBottom: '14px',
    alignItems: 'end',
  },
  billRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '14px',
  },
  billTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '4px',
  },
  billTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: themeTokens.text.primary,
  },
  billMeta: {
    fontSize: '13px',
    color: themeTokens.text.secondary,
    lineHeight: 1.6,
  },
  breakdownGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '14px',
    marginTop: '8px',
    fontSize: '13px',
    color: themeTokens.text.secondary,
  },
  billActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
})
