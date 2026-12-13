import {
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
  Moon,
  Settings,
  Sun,
  Users,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { Button } from 'shared/components'
import { useWidgetsTranslation } from 'widgets/locale'
import { adminLayoutStyles } from './styles'

export interface AdminLayoutProps {
  adminName: string
  onSignOut: () => void
  children: ReactNode
}

export function AdminLayout({
  adminName,
  onSignOut,
  children,
}: AdminLayoutProps) {
  const { t } = useWidgetsTranslation()
  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'dark',
  )

  const handleToggleTheme = () => {
    const next = isDark ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    setIsDark(!isDark)
  }

  const navItems = [
    { to: '/', label: t('navDashboard'), icon: LayoutDashboard },
    { to: '/rooms', label: t('navRooms'), icon: Building2 },
    { to: '/tenants', label: t('navTenants'), icon: Users },
    { to: '/bills', label: t('navBills'), icon: FileText },
    { to: '/settings', label: t('navSettings'), icon: Settings },
  ]

  return (
    <div style={adminLayoutStyles.shell}>
      <aside style={adminLayoutStyles.sidebar}>
        <div>
          <div style={adminLayoutStyles.brand}>
            <img
              src="/favicon.svg"
              alt={t('appName')}
              style={adminLayoutStyles.brandIcon}
            />
            <span>{t('appName')}</span>
          </div>
          <nav style={adminLayoutStyles.navList}>
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  style={({ isActive }) => ({
                    ...adminLayoutStyles.navLink,
                    ...(isActive ? adminLayoutStyles.navLinkActive : {}),
                  })}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div style={adminLayoutStyles.footer}>
          <div style={adminLayoutStyles.adminName}>{adminName}</div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            fullWidth
            onClick={handleToggleTheme}
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
            <span>{t('toggleTheme')}</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            fullWidth
            onClick={onSignOut}
          >
            <LogOut size={15} />
            <span>{t('signOut')}</span>
          </Button>
        </div>
      </aside>
      <main style={adminLayoutStyles.main}>{children}</main>
    </div>
  )
}
