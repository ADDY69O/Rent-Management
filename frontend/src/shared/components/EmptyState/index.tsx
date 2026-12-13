import type { ReactNode } from 'react'
import { emptyStateStyles } from './styles'

export interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div style={emptyStateStyles.container}>
      <h4 style={emptyStateStyles.title}>{title}</h4>
      {description ? (
        <p style={emptyStateStyles.description}>{description}</p>
      ) : null}
      {action ?? null}
    </div>
  )
}
