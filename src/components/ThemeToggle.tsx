import { Moon, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { resolvedTheme, setThemePreference, subscribeTheme } from '../lib/theme'

function useResolvedTheme() {
  return useSyncExternalStore(subscribeTheme, () => resolvedTheme())
}

/** Botón de icono (cabecera). */
export function ThemeToggle({ className = 'icon-button' }: { className?: string }) {
  const theme = useResolvedTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      className={`${className} theme-toggle`}
      onClick={() => setThemePreference(next)}
      aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
      title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
    >
      {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  )
}

/** Fila con interruptor (menú lateral, panel admin). */
export function ThemeSwitchRow({ className = '' }: { className?: string }) {
  const theme = useResolvedTheme()
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      className={`theme-switch-row ${className}`.trim()}
      onClick={() => setThemePreference(dark ? 'light' : 'dark')}
    >
      {dark ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
      <span>Modo oscuro</span>
      <span className={`switch${dark ? ' on' : ''}`} aria-hidden="true">
        <span />
      </span>
    </button>
  )
}
