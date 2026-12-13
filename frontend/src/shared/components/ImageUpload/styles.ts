import { createStyles, themeTokens } from 'shared/styles'

export const imageUploadStyles = createStyles({
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    minWidth: 0,
  },
  label: {
    fontSize: '13px',
    fontWeight: 600,
    color: themeTokens.text.secondary,
  },
  previewBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '10px',
    minHeight: '94px',
    padding: '10px 12px',
    borderRadius: themeTokens.radius.sm,
    border: `1px dashed ${themeTokens.border.dark}`,
    backgroundColor: themeTokens.background.paper,
  },
  thumbnail: {
    width: '72px',
    height: '72px',
    objectFit: 'cover',
    borderRadius: themeTokens.radius.sm,
    border: `1px solid ${themeTokens.border.main}`,
    cursor: 'zoom-in',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '6px',
  },
  placeholder: {
    fontSize: '13px',
    color: themeTokens.text.tertiary,
  },
  hiddenInput: {
    display: 'none',
  },
})
