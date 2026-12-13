import { ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { breadcrumbsStyles } from './styles'

export interface BreadcrumbItem {
  label: string
  to?: string
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[]
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" style={breadcrumbsStyles.nav}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1
        return (
          <Fragment key={`${item.label}-${idx}`}>
            {idx > 0 ? <ChevronRight size={14} /> : null}
            {item.to && !isLast ? (
              <Link to={item.to} style={breadcrumbsStyles.link}>
                {item.label}
              </Link>
            ) : (
              <span style={breadcrumbsStyles.current}>{item.label}</span>
            )}
          </Fragment>
        )
      })}
    </nav>
  )
}
