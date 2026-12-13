import { createStyles, themeTokens } from 'shared/styles'

export const createBillViewStyles = createStyles({
  headerRow: {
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
  layoutGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
    gap: '20px',
    alignItems: 'start',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: themeTokens.text.secondary,
  },
  extraItemRow: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr auto',
    gap: '8px',
    alignItems: 'end',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 0',
    fontSize: '14px',
    color: themeTokens.text.secondary,
    borderBottom: `1px solid ${themeTokens.border.main}`,
  },
  summaryTotalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0 4px',
    fontSize: '18px',
    fontWeight: 800,
    color: themeTokens.text.primary,
  },
  errorBanner: {
    padding: '10px 12px',
    borderRadius: themeTokens.radius.sm,
    backgroundColor: themeTokens.error.light,
    color: themeTokens.error.text,
    fontSize: '13px',
  },
})
