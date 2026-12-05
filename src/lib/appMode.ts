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
  if (isInstalledApp()) document.documentElement.classList.add('is-app')
}
