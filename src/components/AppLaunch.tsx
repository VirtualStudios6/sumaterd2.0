import { ArrowRight, MessageCircle, Newspaper, Vote } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { isInstalledApp } from '../lib/appMode'
import { applyTheme } from '../lib/theme'

type Phase = 'intro' | 'welcome' | 'exit' | 'done'

const WELCOMED_KEY = 'sumaterd:welcomed'
const LAUNCHED_KEY = 'sumaterd:launched'
const BRAND_BG = '#050b18'

function hasBeenWelcomed() {
  try {
    return localStorage.getItem(WELCOMED_KEY) === '1'
  } catch {
    return false
  }
}

/** Solo una vez por arranque de la app (no al recargar ni al navegar). */
function shouldShow() {
  if (!isInstalledApp() || window.location.pathname.startsWith('/admin')) return false
  try {
    if (sessionStorage.getItem(LAUNCHED_KEY) === '1') return false
    sessionStorage.setItem(LAUNCHED_KEY, '1')
  } catch {
    // sin sessionStorage: se muestra igualmente
  }
  return true
}

// Se decide una sola vez al cargar el módulo (el modo estricto de React repite los inicializadores).
let showOnThisLaunch: boolean | null = null
function showLaunch() {
  if (showOnThisLaunch === null) showOnThisLaunch = shouldShow()
  return showOnThisLaunch
}

// Si el HTML ya mostró el logo (arranque), no se repite su animación de entrada.
const fromBoot =
  typeof document !== 'undefined' && document.documentElement.classList.contains('is-booting')

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Pantalla de arranque de la app: animación del logo y, la primera vez, una bienvenida con
 * el botón Entrar. En arranques siguientes la animación da paso directo a las noticias.
 */
export function AppLaunch() {
  const [phase, setPhase] = useState<Phase>(() => (showLaunch() ? 'intro' : 'done'))
  const [welcomed] = useState(hasBeenWelcomed)

  // El arranque nativo (TWA) y el HTML ya muestran el fondo de marca: lo retiramos al montar.
  useEffect(() => {
    document.getElementById('boot-splash')?.remove()
    document.documentElement.classList.remove('is-booting')
  }, [])

  const active = phase !== 'done'
  useEffect(() => {
    if (!active) return
    const root = document.getElementById('root')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BRAND_BG)
    document.body.style.overflow = 'hidden'
    // La app de fondo queda inerte: el foco y los lectores de pantalla se quedan en la bienvenida.
    root?.setAttribute('inert', '')
    return () => {
      root?.removeAttribute('inert')
      document.body.style.overflow = ''
      applyTheme()
      // Al entrar, el foco pasa al contenido.
      const main = document.getElementById('contenido')
      if (main) {
        main.setAttribute('tabindex', '-1')
        main.focus({ preventScroll: true })
      }
    }
  }, [active])

  useEffect(() => {
    if (phase === 'intro') {
      const t = window.setTimeout(
        () => setPhase(welcomed ? 'exit' : 'welcome'),
        reducedMotion() ? 300 : welcomed ? 1500 : 1900,
      )
      return () => window.clearTimeout(t)
    }
    if (phase === 'exit') {
      const t = window.setTimeout(() => setPhase('done'), reducedMotion() ? 0 : 520)
      return () => window.clearTimeout(t)
    }
  }, [phase, welcomed])

  if (phase === 'done') return null

  const enter = () => {
    try {
      localStorage.setItem(WELCOMED_KEY, '1')
    } catch {
      // ignorar
    }
    setPhase('exit')
  }

  return createPortal(
    <div
      className={`app-launch is-${phase}${welcomed ? ' is-returning' : ''}${fromBoot ? ' from-boot' : ''}`}
      role={phase === 'welcome' ? 'dialog' : 'status'}
      aria-modal={phase === 'welcome' ? true : undefined}
      aria-label={phase === 'welcome' ? 'Bienvenida a SumateRD' : 'Cargando SumateRD'}
    >
      <div className="app-launch-aurora" aria-hidden="true">
        <span className="orb blue" />
        <span className="orb red" />
      </div>

      <div className="app-launch-center">
        <div className="app-launch-logo">
          <span className="app-launch-ring" aria-hidden="true" />
          <span className="app-launch-ring delay" aria-hidden="true" />
          <img src="/brand/logo.png" alt="SumateRD" width="132" height="126" />
        </div>
        <div className="app-launch-loader" aria-hidden="true">
          <span />
        </div>
        {welcomed && phase !== 'welcome' && (
          <p className="app-launch-again">Bienvenido de nuevo</p>
        )}
      </div>

      {phase === 'welcome' && (
        <div className="app-launch-welcome">
          <p className="app-launch-eyebrow">Bienvenido a</p>
          <h1>
            SumateRD <span>app</span>
          </h1>
          <p className="app-launch-lead">
            Noticias, opinión y participación ciudadana. Una oportunidad para rescatar el país.
          </p>
          <ul className="app-launch-features">
            <li>
              <Newspaper aria-hidden="true" /> Noticias
            </li>
            <li>
              <MessageCircle aria-hidden="true" /> Foro
            </li>
            <li>
              <Vote aria-hidden="true" /> Cambio
            </li>
          </ul>
          <button type="button" className="app-launch-enter" onClick={enter} autoFocus>
            Entrar <ArrowRight aria-hidden="true" />
          </button>
        </div>
      )}
    </div>,
    document.body,
  )
}
