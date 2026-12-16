/**
 * Detecta si el sitio corre como app instalada (APK/TWA de Android o PWA instalada)
 * y marca <html class="is-app"> para aplicar la experiencia de app nativa.
 * La señal del TWA (referrer android-app:// o ?source=twa) solo llega en la primera
 * carga, por eso se recuerda durante la sesión.
 */
const KEY = 'sumaterd:is-app'

export function isInstalledApp(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (sessionStorage.getItem(KEY) === '1') return true
  } catch {
    // sessionStorage no disponible (modo privado estricto)
  }
  const source = new URLSearchParams(window.location.search).get('source')
  const detected =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.matchMedia?.('(display-mode: window-controls-overlay)').matches ||
    document.referrer.startsWith('android-app://') ||
    source === 'twa' ||
    source === 'pwa' ||
    // iOS Safari "Añadir a pantalla de inicio"
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  if (detected) {
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      // ignorar
    }
  }
  return Boolean(detected)
}

export function applyAppMode() {
  if (!isInstalledApp()) return
  document.documentElement.classList.add('is-app')
  // Ya quedó recordado en la sesión: se quita ?source= para que un enlace copiado no active el modo app.
  const url = new URL(window.location.href)
  if (url.searchParams.has('source')) {
    url.searchParams.delete('source')
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
  }
  // Como app nativa: sin zoom con los dedos ni con doble toque (solo en la app, no en la web).
  document
    .querySelector('meta[name="viewport"]')
    ?.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover',
    )
  const blockGesture = (event: Event) => event.preventDefault()
  document.addEventListener('gesturestart', blockGesture, { passive: false })
  document.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length > 1) event.preventDefault()
    },
    { passive: false },
  )
}
