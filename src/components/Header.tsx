import {
  Accessibility,
  Download,
  HeartHandshake,
  Facebook,
  Home,
  Instagram,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  UserPlus,
  UserRound,
  Vote,
  X,
  Youtube,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../app/AuthProvider'
import { CATEGORIES, DONATE_URL } from '../lib/constants'
import { logoutUser } from '../services/auth'
import { OPEN_ACCESSIBILITY_EVENT } from './AccessibilityMenu'
import { TelegramIcon, WhatsAppIcon } from './ArticleParts'
import { Brand } from './Brand'
import { NotificationBell } from './NotificationBell'
import { ThemeSwitchRow, ThemeToggle } from './ThemeToggle'

// Para activar una red, pon su URL en `href`.
const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/tu.sumaterd',
    className: 'instagram',
    icon: <Instagram aria-hidden="true" />,
  },
  { label: 'Facebook', href: '', className: 'facebook', icon: <Facebook aria-hidden="true" /> },
  {
    label: 'X',
    href: 'https://x.com/tusumaterd',
    className: 'x',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.72H5.57L16.67 19.2Z"
        />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@tusumaterd',
    className: 'youtube',
    icon: <Youtube aria-hidden="true" />,
  },
  { label: 'WhatsApp', href: '', className: 'whatsapp', icon: <WhatsAppIcon /> },
  { label: 'Telegram', href: '', className: 'telegram', icon: <TelegramIcon /> },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user } = useAuth()
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    // Con el menú abierto se ocultan la barra inferior y el botón flotante.
    document.documentElement.classList.toggle('menu-open', open)
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])
  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header-main container">
        <button
          className="icon-button mobile-only header-menu-button"
          aria-label="Abrir menú"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <Menu />
        </button>
        <Brand to="/noticias" />
        <nav className="desktop-nav" aria-label="Navegación principal">
          <NavLink to="/noticias" end>
            Inicio
          </NavLink>
          {CATEGORIES.filter((c) => c.main).map((c) => (
            <NavLink key={c.slug} to={`/categoria/${c.slug}`}>
              {c.name}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="text-button desktop-only header-app-link" to="/app">
            <Download aria-hidden="true" /> App
          </Link>
          <NotificationBell />
          <Link className="icon-button" to="/buscar" aria-label="Buscar">
            <Search />
          </Link>
          <ThemeToggle />
          {user ? (
            <>
              <Link to="/perfil" className="user-link desktop-only">
                <UserRound /> Perfil
              </Link>
              <button className="text-button desktop-only" onClick={() => void logoutUser()}>
                Salir
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-button desktop-only">
                Iniciar sesión
              </Link>
              <Link to="/registro" className="button small desktop-only">
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="social-strip">
        {SOCIAL_LINKS.map(({ label, href, className, icon }) => (
          <a
            key={label}
            className={`social-strip-icon ${className}`}
            href={href || '#'}
            onClick={href ? undefined : (event) => event.preventDefault()}
            target={href ? '_blank' : undefined}
            rel={href ? 'noreferrer' : undefined}
            aria-label={
              href
                ? `${label} de SumateRD (se abre en una pestaña nueva)`
                : `${label} de SumateRD (próximamente)`
            }
          >
            {icon}
          </a>
        ))}
      </div>
      {open &&
        createPortal(
          <div className="mobile-menu-layer" onClick={() => setOpen(false)}>
            <div
              className="mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menú"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="drawer-hero">
                <img
                  src="/brand/logo-completo.webp"
                  alt="Súmate RD, Partido Independiente de Ideales Duartianos"
                  width="720"
                  height="462"
                />
                <button
                  className="drawer-close"
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar menú"
                >
                  <X />
                </button>
              </div>
              <nav className="drawer-list" aria-label="Menú">
                <NavLink to="/noticias" end className="drawer-row">
                  <Home aria-hidden="true" /> Inicio
                </NavLink>
                {user ? (
                  <>
                    <NavLink to="/perfil" className="drawer-row">
                      <UserRound aria-hidden="true" /> Mi perfil
                    </NavLink>
                    <button type="button" className="drawer-row" onClick={() => void logoutUser()}>
                      <LogOut aria-hidden="true" /> Cerrar sesión
                    </button>
                  </>
                ) : (
                  <>
                    <NavLink to="/registro" className="drawer-row">
                      <UserPlus aria-hidden="true" /> Crear cuenta
                    </NavLink>
                    <NavLink to="/login" className="drawer-row">
                      <LogIn aria-hidden="true" /> Iniciar sesión
                    </NavLink>
                  </>
                )}
              </nav>
              <div className="drawer-list drawer-group">
                <ThemeSwitchRow className="drawer-row drawer-theme" />
                <button
                  type="button"
                  className="drawer-row"
                  onClick={() => {
                    setOpen(false)
                    window.dispatchEvent(new Event(OPEN_ACCESSIBILITY_EVENT))
                  }}
                >
                  <Accessibility aria-hidden="true" /> Accesibilidad
                </button>
                <a
                  className="drawer-row drawer-donate"
                  href={DONATE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <HeartHandshake aria-hidden="true" /> Donar
                </a>
              </div>
              <div className="drawer-social" aria-label="Redes sociales">
                <span>Síguenos</span>
                <div>
                  {SOCIAL_LINKS.map(({ label, href, className, icon }) =>
                    href ? (
                      <a
                        key={label}
                        className={`social-strip-icon ${className}`}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${label} de SumateRD (se abre en una pestaña nueva)`}
                      >
                        {icon}
                      </a>
                    ) : (
                      <span
                        key={label}
                        className={`social-strip-icon ${className} is-soon`}
                        role="img"
                        aria-label={`${label} de SumateRD (próximamente)`}
                        title="Próximamente"
                      >
                        {icon}
                      </span>
                    ),
                  )}
                </div>
              </div>
              <p className="drawer-credit">
                <span className="drawer-credit-by">
                  App by: <strong>Juan Taveras</strong>
                </span>
                <small>© {Math.max(new Date().getFullYear(), 2027)} SumateRD</small>
              </p>
            </div>
          </div>,
          document.body,
        )}
    </header>
  )
}

export function MobileTabBar() {
  const { user } = useAuth()
  const tabs = [
    { to: '/noticias', label: 'Inicio', icon: Home, end: true },
    { to: '/categoria/opinion', label: 'Foro', icon: MessageCircle },
    { to: '/categoria/cambio', label: 'Cambio', icon: Vote },
    // Donar abre Patreon fuera de la app; la búsqueda está en la cabecera.
    { to: DONATE_URL, label: 'Donar', icon: HeartHandshake, external: true },
    { to: user ? '/perfil' : '/login', label: 'Mi cuenta', icon: UserRound },
  ]
  const pathname = useLocation().pathname.replace(/(.)\/$/, '$1')
  const activeIndex = tabs.findIndex(({ to, end, external }) => {
    if (external) return false
    return end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)
  })
  return (
    <nav className="tab-bar" aria-label="Navegación de la app">
      {activeIndex >= 0 && (
        <span
          className="tab-bar-indicator"
          aria-hidden="true"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />
      )}
      {tabs.map(({ to, label, icon: Icon, end, external }) =>
        external ? (
          <a key={label} href={to} target="_blank" rel="noopener noreferrer" className="tab-donate">
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </a>
        ) : (
          <NavLink key={label} to={to} end={end}>
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ),
      )}
    </nav>
  )
}
