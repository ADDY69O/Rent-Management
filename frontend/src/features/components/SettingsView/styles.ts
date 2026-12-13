import { createStyles, themeTokens } from 'shared/styles'

export const settingsViewStyles = createStyles({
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
  viewContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    maxWidth: '720px',
  },
  viewRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '16px',
    padding: '10px 0',
    borderBottom: `1px solid ${themeTokens.border.main}`,
    fontSize: '14px',
  },
  viewLabel: {
    color: themeTokens.text.secondary,
    fontWeight: 500,
  },
  viewValue: {
    color: themeTokens.text.primary,
    fontWeight: 600,
    textAlign: 'right',
  },
  qrPreview: {
    width: '120px',
    height: '120px',
    objectFit: 'contain',
    borderRadius: themeTokens.radius.sm,
    border: `1px solid ${themeTokens.border.main}`,
    padding: '4px',
    backgroundColor: themeTokens.background.default,
    cursor: 'zoom-in',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    maxWidth: '720px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  actions: {
    display: 'flex',
    gap: '10px',
  },
  successBanner: {
    padding: '10px 12px',
    borderRadius: themeTokens.radius.sm,
    backgroundColor: themeTokens.success.light,
    color: themeTokens.success.text,
    fontSize: '13px',
  },
})
