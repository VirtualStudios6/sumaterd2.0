import { useEffect } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from './app/AuthProvider'
import { SiteSettingsProvider } from './app/SiteSettingsProvider'
import { router } from './app/router'
import { AppLaunch } from './components/AppLaunch'
import { UpdatePrompt } from './components/UpdatePrompt'
import { AdminProvider } from './features/admin/AdminProvider'
import { applyManifestForPath } from './lib/pwaManifest'

export function AppRoot() {
  useEffect(() => {
    applyManifestForPath(router.state.location.pathname)
    return router.subscribe((state) => applyManifestForPath(state.location.pathname))
  }, [])
  return (
    <HelmetProvider>
      <AuthProvider>
        <SiteSettingsProvider>
          <AdminProvider>
            <RouterProvider router={router} />
            <AppLaunch />
            <UpdatePrompt />
          </AdminProvider>
        </SiteSettingsProvider>
      </AuthProvider>
    </HelmetProvider>
  )
}
