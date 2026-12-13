import type { CSSProperties } from 'react'

export const themeTokens = {
  background: {
    paper: 'var(--bg-paper)',
    default: 'var(--bg-default)',
  },
  state: {
    hover: 'var(--state-hover)',
    active: 'var(--state-active)',
  },
  text: {
    primary: 'var(--text-primary)',
    secondary: 'var(--text-secondary)',
    tertiary: 'var(--text-tertiary)',
  },
  border: {
    main: 'var(--border-main)',
    dark: 'var(--border-dark)',
  },
  highlight: {
    main: 'var(--highlight-main)',
    light: 'var(--highlight-light)',
    contrast: 'var(--highlight-contrast)',
  },
  error: {
    main: 'var(--error-main)',
    light: 'var(--error-light)',
    text: 'var(--error-text)',
  },
  success: {
    main: 'var(--success-main)',
    light: 'var(--success-light)',
    text: 'var(--success-text)',
  },
  warning: {
    main: 'var(--warning-main)',
    light: 'var(--warning-light)',
    text: 'var(--warning-text)',
  },
  info: {
    main: 'var(--info-main)',
    light: 'var(--info-light)',
    text: 'var(--info-text)',
  },
  shadow: {
    sm: 'var(--shadow-sm)',
    md: 'var(--shadow-md)',
  },
  radius: {
    sm: 'var(--radius-sm)',
    md: 'var(--radius-md)',
    lg: 'var(--radius-lg)',
  },
} as const

export function createStyles<T extends Record<string, CSSProperties>>(styles: T): T {
  return styles
}
