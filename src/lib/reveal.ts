import { useEffect } from 'react'

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Anima la entrada de elementos al aparecer en pantalla (fade + subida suave, escalonado).
 * Marca los elementos que coinciden con `selector` y les añade `is-revealed` al verse.
 * `deps` permite reaplicarlo cuando cambia el contenido (p. ej. tras cargar artículos).
 */
export function useRevealOnScroll(selector: string, deps: unknown[] = []) {
  useEffect(() => {
    const elements = [...document.querySelectorAll<HTMLElement>(selector)].filter(
      (el) => !el.classList.contains('is-revealed'),
    )
    if (!elements.length) return
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('reveal', 'is-revealed'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        // Escalona los que entran a la vez
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            const el = entry.target as HTMLElement
            el.style.transitionDelay = `${Math.min(index, 6) * 70}ms`
            el.classList.add('is-revealed')
            observer.unobserve(el)
          })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    elements.forEach((el) => {
      el.classList.add('reveal')
      observer.observe(el)
    })
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
