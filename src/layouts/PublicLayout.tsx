import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { AccessibilityMenu } from '../components/AccessibilityMenu'
import { Header, MobileTabBar } from '../components/Header'
import { ImageLightbox } from '../components/ImageLightbox'
import { Footer } from '../components/Footer'
export function PublicLayout() {
  const { pathname } = useLocation()
  // La clave por ruta reinicia la animación de entrada de cada pantalla.
  const screen = pathname.startsWith('/articulo/') ? 'screen screen-push' : 'screen'
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">
        <div className={screen} key={pathname}>
          <Outlet />
        </div>
      </main>
      <Footer />
      <MobileTabBar />
      <ImageLightbox />
      <AccessibilityMenu />
      <ScrollRestoration />
    </>
  )
}
