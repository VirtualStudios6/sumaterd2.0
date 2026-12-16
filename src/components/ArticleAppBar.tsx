import { ArrowLeft, Share2, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'

/** Botón "Resumir con IA". La función aún no está disponible: abre un aviso de próximamente. */
export function AiSummaryButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <>
      <button
        type="button"
        className={compact ? 'appbar-icon ai-summary-icon' : 'ai-summary-button'}
        onClick={() => setOpen(true)}
        aria-label="Resumir con IA"
        title="Resumir con IA"
      >
        <Sparkles aria-hidden="true" />
        {!compact && <span>Resumir con IA</span>}
      </button>
      {open &&
        createPortal(
          <div className="sheet-layer" onClick={() => setOpen(false)}>
            <div
              className="sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ai-sheet-title"
              onClick={(event) => event.stopPropagation()}
            >
              <span className="sheet-handle" aria-hidden="true" />
              <button className="sheet-close" onClick={() => setOpen(false)} aria-label="Cerrar">
                <X aria-hidden="true" />
              </button>
              <span className="sheet-icon" aria-hidden="true">
                <Sparkles />
              </span>
              <h2 id="ai-sheet-title">Esta función aún no está lista</h2>
              <p>
                Estamos trabajando en el <strong>resumen con IA</strong>. Muy pronto podrás obtener
                los puntos clave de cada artículo en segundos.
              </p>
              <span className="sheet-badge">Próximamente</span>
              <button type="button" className="button full sheet-ok" onClick={() => setOpen(false)}>
                Entendido
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

/**
 * Barra superior de la pantalla de artículo en móvil/app: atrás, título al hacer scroll,
 * resumen IA y compartir. En escritorio no se muestra.
 */
export function ArticleAppBar({ title, url }: { title: string; url: string }) {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 140)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const back = () => {
    if (window.history.state && window.history.state.idx > 0) navigate(-1)
    else navigate('/noticias')
  }
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // cancelado
      }
    } else {
      await navigator.clipboard?.writeText(url).catch(() => undefined)
    }
  }
  return (
    <div className={`article-appbar${scrolled ? ' is-scrolled' : ''}`}>
      <button type="button" className="appbar-icon" onClick={back} aria-label="Volver">
        <ArrowLeft aria-hidden="true" />
      </button>
      <span className="article-appbar-title" aria-hidden={!scrolled}>
        {title}
      </span>
      <AiSummaryButton compact />
      <button
        type="button"
        className="appbar-icon"
        onClick={() => void share()}
        aria-label="Compartir"
      >
        <Share2 aria-hidden="true" />
      </button>
    </div>
  )
}
