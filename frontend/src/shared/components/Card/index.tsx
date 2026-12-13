import type { CSSProperties, ReactNode } from 'react'
import { cardStyles } from './styles'

export interface CardProps {
  title?: string
  action?: ReactNode
  children: ReactNode
  style?: CSSProperties
}

export function Card({ title, action, children, style }: CardProps) {
  return (
    <div style={{ ...cardStyles.card, ...style }}>
      {title || action ? (
        <div style={cardStyles.header}>
          {title ? <h3 style={cardStyles.title}>{title}</h3> : <span />}
          {action ?? null}
        </div>
      ) : null}
      {children}
    </div>
  )
}
