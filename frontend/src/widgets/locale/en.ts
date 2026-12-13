export const widgetsEnLocale = {
  appName: 'RentManager',
  navDashboard: 'Dashboard',
  navRooms: 'Rooms',
  navTenants: 'Tenants',
  navBills: 'Bills & Receipts',
  navSettings: 'Settings',
  signOut: 'Sign Out',
  toggleTheme: 'Switch Theme',
} as const

export type WidgetsLocaleKey = keyof typeof widgetsEnLocale
