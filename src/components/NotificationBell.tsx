import { Bell, BellOff, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { getActiveNotifications, type SiteNotification } from '../services/notifications'
import { isSafeUrl } from '../utils/content'

const SEEN_KEY = 'sumaterd:notifications-seen'
const REFRESH_MS = 5 * 60 * 1000

function lastSeen() {
  try {
    return Number(localStorage.getItem(SEEN_KEY)) || 0
  } catch {
    return 0
  }
}

function timeAgo(date: Date | null) {
  if (!date) return ''
  const minutes = Math.round((Date.now() - date.getTime()) / 60000)
  if (minutes < 1) return 'Ahora'
  if (minutes < 60) return `Hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `Hace ${hours} h`
  const days = Math.round(hours / 24)
  if (days < 7) return days === 1 ? 'Ayer' : `Hace ${days} días`
  return date.toLocaleDateString('es-DO', { day: 'numeric', month: 'short' })
}

/** Campanita con los avisos que el equipo publica desde el panel de administración. */
export function NotificationBell() {
  const [items, setItems] = useState<SiteNotification[]>([])
  const [seen, setSeen] = useState(lastSeen)
  const [open, setOpen] = useState(false)

  const load = useCallback(() => {
    getActiveNotifications()
      .then(setItems)
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    load()
    const timer = window.setInterval(load, REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [load])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.documentElement.classList.add('menu-open')
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('menu-open')
    }
  }, [open])

  const unread = items.filter((item) => (item.createdAt?.getTime() ?? 0) > seen).length

  const openPanel = () => {
    setOpen(true)
    // Al abrir, todo lo que hay queda como visto.
    const now = Date.now()
    try {
      localStorage.setItem(SEEN_KEY, String(now))
    } catch {
      // ignorar
    }
    window.setTimeout(() => setSeen(now), 600)
  }

  return (
    <>
      <button
        type="button"
        className="icon-button notification-bell"
        onClick={openPanel}
        aria-label={unread ? `Notificaciones: ${unread} nuevas` : 'Notificaciones'}
      >
        <Bell aria-hidden="true" />
        {unread > 0 && (
          <span className="notification-badge" aria-hidden="true">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open &&
        createPortal(
          <div className="sheet-layer" onClick={() => setOpen(false)}>
            <div
              className="sheet notifications-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="notifications-title"
              onClick={(event) => event.stopPropagation()}
            >
              <span className="sheet-handle" aria-hidden="true" />
              <button className="sheet-close" onClick={() => setOpen(false)} aria-label="Cerrar">
                <X aria-hidden="true" />
              </button>
              <h2 id="notifications-title">Notificaciones</h2>
              {items.length === 0 ? (
                <div className="notifications-empty">
                  <BellOff aria-hidden="true" />
                  <p>No hay notificaciones por ahora.</p>
                </div>
              ) : (
                <ul className="notifications-list">
                  {items.map((item) => {
                    const isNew = (item.createdAt?.getTime() ?? 0) > seen
                    const content = (
                      <>
                        <span
                          className={`notification-dot${isNew ? ' new' : ''}`}
                          aria-hidden="true"
                        />
                        <span className="notification-text">
                          <strong>{item.title}</strong>
                          {item.body && <span>{item.body}</span>}
                          <small>
                            {isNew && <b>Nueva · </b>}
                            {timeAgo(item.createdAt)}
                          </small>
                        </span>
                        {item.link && (
                          <ChevronRight aria-hidden="true" className="notification-go" />
                        )}
                      </>
                    )
                    const link = item.link && isSafeUrl(item.link) ? item.link : ''
                    return (
                      <li key={item.id}>
                        {link.startsWith('/') ? (
                          <Link to={link} onClick={() => setOpen(false)}>
                            {content}
                          </Link>
                        ) : link ? (
                          <a href={link} target="_blank" rel="noopener noreferrer">
                            {content}
                          </a>
                        ) : (
                          <div>{content}</div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
