/**
 * Modo claro / oscuro. La preferencia ('system' | 'light' | 'dark') se guarda en
 * localStorage; index.html la aplica antes de pintar para evitar parpadeos.
 */
export type ThemePreference = 'system' | 'light' | 'dark'
const KEY = 'sumaterd:theme'
const listeners = new Set<() => void>()

export function getThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // sin almacenamiento
  }
  return 'system'
}

const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false

export function resolvedTheme(pref = getThemePreference()): 'light' | 'dark' {
  return pref === 'system' ? (systemDark() ? 'dark' : 'light') : pref
}

export function applyTheme() {
  const theme = resolvedTheme()
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  // Durante el arranque de la app la barra de estado lleva el color de marca.
  if (!root.classList.contains('is-booting') && !document.querySelector('.app-launch'))
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#0b1220' : '#ffffff')
  listeners.forEach((listener) => listener())
}

export function setThemePreference(pref: ThemePreference) {
  try {
    if (pref === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, pref)
  } catch {
    // sin almacenamiento
  }
  applyTheme()
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Sigue los cambios del sistema mientras la preferencia sea 'system'. */
export function watchSystemTheme() {
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (getThemePreference() === 'system') applyTheme()
  })
}
