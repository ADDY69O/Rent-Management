import type { ReactNode } from 'react'
import { badgeStyles } from './styles'

export type BadgeTone = 'success' | 'warning' | 'error' | 'info' | 'neutral'

export interface BadgeProps {
  tone?: BadgeTone
  children: ReactNode
}

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span style={{ ...badgeStyles.base, ...badgeStyles[tone] }}>{children}</span>
}
