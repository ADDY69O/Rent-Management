import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAdminProfileQuery } from 'entities/query/auth.query'
import { AuthScreen } from 'features/components/AuthScreen'
import { AUTH_TOKEN_STORAGE_KEY } from 'shared/api/httpClient'
import { PwaInstallBanner, Spinner } from 'shared/components'
import { AdminLayout } from 'widgets/AdminLayout'

const DashboardPage = lazy(() => import('pages/DashboardPage'))
const RoomsPage = lazy(() => import('pages/RoomsPage'))
const TenantsPage = lazy(() => import('pages/TenantsPage'))
const BillsPage = lazy(() => import('pages/BillsPage'))
const CreateBillPage = lazy(() => import('pages/CreateBillPage'))
const BillDetailPage = lazy(() => import('pages/BillDetailPage'))
const PublicReceiptPage = lazy(() => import('pages/PublicReceiptPage'))
const SettingsPage = lazy(() => import('pages/SettingsPage'))
const TenantPortalPage = lazy(() => import('pages/TenantPortalPage'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
})

function AdminRouter() {
  const { admin, isLoading } = useAdminProfileQuery()
  const qc = useQueryClient()

  if (isLoading) {
    return <Spinner />
  }

  if (!admin) {
    return <AuthScreen />
  }

  const handleSignOut = () => {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
    qc.clear()
    window.location.href = '/'
  }

  return (
    <AdminLayout adminName={admin.name} onSignOut={handleSignOut}>
      <Suspense fallback={<Spinner />}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/tenants" element={<TenantsPage />} />
          <Route path="/bills" element={<BillsPage />} />
          <Route path="/bills/new" element={<CreateBillPage />} />
          <Route path="/bills/:id" element={<BillDetailPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AdminLayout>
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route path="/bill/:shareToken" element={<PublicReceiptPage />} />
            <Route path="/tenant" element={<TenantPortalPage />} />
            <Route path="/*" element={<AdminRouter />} />
          </Routes>
        </Suspense>
        <PwaInstallBanner />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
