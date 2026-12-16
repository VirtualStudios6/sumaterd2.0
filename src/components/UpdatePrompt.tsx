import { Download, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { installedAndroidVersion } from '../lib/appMode'
import { ANDROID_APK } from '../lib/constants'

const DISMISSED_KEY = 'sumaterd:update-dismissed'

function needsUpdate() {
  const installed = installedAndroidVersion()
  if (installed === null || installed >= ANDROID_APK.versionCode) return false
  if (window.location.pathname.startsWith('/admin')) return false
  try {
    // "Más tarde" lo pospone hasta el próximo arranque de la app.
    return sessionStorage.getItem(DISMISSED_KEY) !== '1'
  } catch {
    return true
  }
}

/** Avisa al abrir la app de Android si hay un APK más nuevo y lleva a descargarlo. */
export function UpdatePrompt() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!needsUpdate()) return
    // Se muestra cuando termina la pantalla de arranque.
    const timer = window.setInterval(() => {
      if (document.querySelector('.app-launch')) return
      window.clearInterval(timer)
      setOpen(true)
    }, 400)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && later()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  function later() {
    try {
      sessionStorage.setItem(DISMISSED_KEY, '1')
    } catch {
      // ignorar
    }
    setOpen(false)
  }

  return createPortal(
    <div className="sheet-layer" onClick={later}>
      <div
        className="sheet update-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-title"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="sheet-handle" aria-hidden="true" />
        <button className="sheet-close" onClick={later} aria-label="Cerrar">
          <X aria-hidden="true" />
        </button>
        <span className="sheet-icon update-icon" aria-hidden="true">
          <Download />
        </span>
        <h2 id="update-title">Nueva versión disponible</h2>
        <p>
          Ya está lista la versión {ANDROID_APK.version} de SumateRD, con mejoras para que la app
          funcione mejor. Descárgala e instálala encima de la que tienes; no perderás nada.
        </p>
        <a
          className="button full update-download"
          href={ANDROID_APK.url}
          download="SumateRD.apk"
          onClick={later}
        >
          <Download aria-hidden="true" /> Actualizar ahora
        </a>
        <button type="button" className="update-later" onClick={later}>
          Más tarde
        </button>
      </div>
    </div>,
    document.body,
  )
}
