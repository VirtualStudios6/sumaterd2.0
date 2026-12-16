import { X, ZoomIn, ZoomOut } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/** Imágenes que se pueden ampliar: la portada y las del cuerpo de un artículo. */
const ZOOMABLE = '.article-page .article-cover img, .article-page .prose img'

/**
 * Visor a pantalla completa para las imágenes de los artículos. Se abre al tocar una
 * imagen y se cierra con la X, tocando el fondo, con Escape o con el botón Atrás de
 * Android. Doble toque (o el botón de lupa) alterna el zoom; con zoom se puede desplazar.
 */
export function ImageLightbox() {
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const pushed = useRef(false)

  const close = useCallback(() => {
    if (pushed.current) {
      // Quita la entrada del historial que se añadió al abrir; popstate cierra el visor.
      history.back()
      return
    }
    setImage(null)
  }, [])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const img = target?.closest?.(ZOOMABLE) as HTMLImageElement | null
      if (!img || img.closest('a')) return
      event.preventDefault()
      returnFocus.current = img
      setZoomed(false)
      setImage({ src: img.currentSrc || img.src, alt: img.alt })
      history.pushState({ ...(history.state as object), lightbox: true }, '')
      pushed.current = true
    }
    const onPop = () => {
      if (!pushed.current) return
      pushed.current = false
      setImage(null)
    }
    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPop)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  useEffect(() => {
    if (!image) {
      returnFocus.current?.focus?.({ preventScroll: true })
      return
    }
    closeRef.current?.focus()
    const html = document.documentElement
    html.classList.add('lightbox-open')
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      html.classList.remove('lightbox-open')
      window.removeEventListener('keydown', onKey)
    }
  }, [image, close])

  if (!image) return null
  return createPortal(
    <div
      className={`lightbox${zoomed ? ' is-zoomed' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={image.alt ? `Imagen: ${image.alt}` : 'Imagen ampliada'}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className="lightbox-bar">
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? 'Reducir imagen' : 'Ampliar imagen'}
        >
          {zoomed ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}
        </button>
        <button ref={closeRef} type="button" onClick={close} aria-label="Cerrar imagen">
          <X aria-hidden="true" />
        </button>
      </div>
      <div
        className="lightbox-stage"
        onClick={(event) => event.target === event.currentTarget && close()}
      >
        <img src={image.src} alt={image.alt} onDoubleClick={() => setZoomed((z) => !z)} />
      </div>
      {image.alt && !zoomed && <p className="lightbox-caption">{image.alt}</p>}
    </div>,
    document.body,
  )
}
