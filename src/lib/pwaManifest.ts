/**
 * El sitio público y el panel admin se instalan como apps distintas:
 * en rutas /admin se enlaza admin.webmanifest (start_url /admin) en vez del manifiesto público.
 */
export function applyManifestForPath(pathname: string) {
  const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
  if (!link) return
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')
  const href = isAdmin ? '/admin.webmanifest' : '/manifest.webmanifest'
  if (link.getAttribute('href') !== href) link.setAttribute('href', href)
  document
    .querySelector('meta[name="apple-mobile-web-app-title"]')
    ?.setAttribute('content', isAdmin ? 'SumateRD Admin' : 'SumateRD')
}
