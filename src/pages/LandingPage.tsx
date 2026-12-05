import {
  ArrowRight,
  ChevronDown,
  Download,
  Handshake,
  MessageCircle,
  Newspaper,
  Sparkles,
  UsersRound,
  Vote,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useSiteSettings } from '../app/SiteSettingsProvider'
import { categoryName, FitImage } from '../components/ArticleParts'
import { isInstalledApp } from '../lib/appMode'
import { isPublicCategory } from '../lib/constants'
import { useRevealOnScroll } from '../lib/reveal'
import { getFeedArticles } from '../services/articles'
import type { Article } from '../types'

const PILLARS = [
  'Transparencia',
  'Participación',
  'Juventud',
  'Cultura',
  'Comunidad',
  'Diáspora',
  'Democracia',
  'Futuro',
]

/** Cuenta de 0 al valor cuando aparece en pantalla. */
function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el || !value) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setShown(value)
      return
    }
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / 1400)
        setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])
  return (
    <span ref={ref}>
      {shown}
      {suffix}
    </span>
  )
}

export function LandingPage() {
  const { siteName, contactEmail } = useSiteSettings()
  const [articles, setArticles] = useState<Article[]>([])
  const [total, setTotal] = useState(0)
  const installed = isInstalledApp()
  useEffect(() => {
    getFeedArticles(30)
      .then(({ articles: items }) => {
        const visible = items.filter((a) => isPublicCategory(a.category))
        setTotal(visible.length)
        setArticles(visible.slice(0, 3))
      })
      .catch(() => undefined)
  }, [])
  useRevealOnScroll('.landing [data-reveal]', [articles.length])
  const partnerHref = contactEmail
    ? `mailto:${contactEmail}?subject=${encodeURIComponent('Quiero apoyar a SumateRD')}`
    : '/contacto'

  return (
    <div className="landing">
      <Helmet>
        <title>{siteName} — Súmate a una nueva forma de hacer país</title>
        <meta
          name="description"
          content="SumateRD: noticias, opinión y participación ciudadana para construir una nueva democracia en República Dominicana."
        />
      </Helmet>

      <header className="landing-nav">
        <Link to="/" className="landing-brand" aria-label={siteName}>
          <img src="/brand/logo.png" alt={siteName} width="104" height="48" />
        </Link>
        <nav aria-label="Principal">
          <Link to="/noticias">Noticias</Link>
          <Link to="/categoria/cambio">Proyecto Cambio</Link>
          <Link to="/noticias" className="landing-nav-cta">
            Entrar <ArrowRight aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-aurora" aria-hidden="true">
          <span className="orb blue" />
          <span className="orb red" />
          <span className="orb white" />
          <span className="grid" />
        </div>
        <div className="landing-hero-content">
          <p className="landing-kicker">
            <Sparkles aria-hidden="true" /> Plataforma ciudadana · República Dominicana
          </p>
          <h1>
            Una nueva forma de <span className="landing-gradient-text">hacer país</span>.
          </h1>
          <p className="landing-lead">
            Noticias, opinión y participación en un solo lugar. Súmate a la comunidad que está
            construyendo una nueva democracia, con la gente y para la gente.
          </p>
          <div className="landing-ctas">
            <Link to="/noticias" className="landing-btn primary">
              <Newspaper aria-hidden="true" /> Entrar al portal de noticias
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link to="/categoria/cambio" className="landing-btn ghost">
              Quiero ser parte
            </Link>
          </div>
        </div>
        <a href="#descubre" className="landing-scroll" aria-label="Descubre más">
          <ChevronDown aria-hidden="true" />
        </a>
      </section>

      <div className="landing-marquee" aria-hidden="true">
        <div>
          {[...PILLARS, ...PILLARS].map((pillar, index) => (
            <span key={`${pillar}-${index}`}>{pillar}</span>
          ))}
        </div>
      </div>

      <section className="landing-section" id="descubre">
        <p className="landing-eyebrow" data-reveal>
          Lo que estamos construyendo
        </p>
        <h2 data-reveal>Una plataforma para informarte, opinar y actuar.</h2>
        <div className="landing-features">
          <Link to="/noticias" className="landing-feature" data-reveal>
            <span className="landing-feature-icon blue">
              <Newspaper aria-hidden="true" />
            </span>
            <h3>Portal de noticias</h3>
            <p>Opinión y análisis con voz propia sobre lo que pasa en el país.</p>
            <span className="landing-feature-link">
              Leer ahora <ArrowRight aria-hidden="true" />
            </span>
          </Link>
          <Link to="/categoria/opinion" className="landing-feature" data-reveal>
            <span className="landing-feature-icon red">
              <MessageCircle aria-hidden="true" />
            </span>
            <h3>Foro ciudadano</h3>
            <p>Un espacio abierto para conversar con respeto y proponer ideas.</p>
            <span className="landing-feature-link">
              Participar <ArrowRight aria-hidden="true" />
            </span>
          </Link>
          <Link to="/categoria/cambio" className="landing-feature" data-reveal>
            <span className="landing-feature-icon green">
              <Vote aria-hidden="true" />
            </span>
            <h3>Proyecto Cambio</h3>
            <p>Súmate al movimiento que impulsa una nueva opción política.</p>
            <span className="landing-feature-link">
              Unirme <ArrowRight aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      <section className="landing-stats" aria-label="SumateRD en cifras">
        <div data-reveal>
          <strong>
            <CountUp value={32} />
          </strong>
          <span>provincias, una sola voz</span>
        </div>
        <div data-reveal>
          <strong>
            <CountUp value={Math.max(total, 1)} suffix="+" />
          </strong>
          <span>publicaciones en el portal</span>
        </div>
        <div data-reveal>
          <strong>
            <CountUp value={100} suffix="%" />
          </strong>
          <span>ciudadana e independiente</span>
        </div>
      </section>

      {articles.length > 0 && (
        <section className="landing-section">
          <p className="landing-eyebrow" data-reveal>
            Lo último en el portal
          </p>
          <h2 data-reveal>Lo que se está conversando.</h2>
          <div className="landing-stories">
            {articles.map((article) => (
              <Link
                key={article.id}
                to={`/articulo/${article.slug}`}
                className="landing-story"
                data-reveal
              >
                {article.coverImage && (
                  <FitImage src={article.coverImage} alt={article.coverImageAlt} />
                )}
                <span className="landing-story-cat">{categoryName(article.category)}</span>
                <h3>{article.title}</h3>
              </Link>
            ))}
          </div>
          <div className="landing-center" data-reveal>
            <Link to="/noticias" className="landing-btn primary">
              Ver todas las noticias <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <section className="landing-section">
        <p className="landing-eyebrow" data-reveal>
          Súmate
        </p>
        <h2 data-reveal>Hay un lugar para ti en este proyecto.</h2>
        <div className="landing-join">
          <div className="landing-join-card" data-reveal>
            <UsersRound aria-hidden="true" />
            <h3>Únete como ciudadano</h3>
            <p>
              Crea tu cuenta, participa en el foro y registra tu interés en Proyecto Cambio. Tu voz
              cuenta desde el primer día.
            </p>
            <div className="landing-join-actions">
              <Link to="/registro" className="landing-btn primary small">
                Crear mi cuenta
              </Link>
              <Link to="/categoria/cambio" className="landing-btn ghost small">
                Quiero participar
              </Link>
            </div>
          </div>
          <div className="landing-join-card highlight" data-reveal>
            <Handshake aria-hidden="true" />
            <h3>Aliados e inversión</h3>
            <p>
              ¿Quieres apoyar, patrocinar o invertir en el crecimiento de {siteName}? Construyamos
              juntos una plataforma ciudadana con alcance nacional y en la diáspora.
            </p>
            <div className="landing-join-actions">
              {partnerHref.startsWith('mailto:') ? (
                <a href={partnerHref} className="landing-btn light small">
                  Conversemos <ArrowRight aria-hidden="true" />
                </a>
              ) : (
                <Link to={partnerHref} className="landing-btn light small">
                  Conversemos <ArrowRight aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {!installed && (
        <section className="landing-app" data-reveal>
          <div>
            <p className="landing-eyebrow">App para Android</p>
            <h2>Lleva {siteName} en tu bolsillo.</h2>
            <p>Noticias, foro y Proyecto Cambio a un toque, siempre actualizados.</p>
          </div>
          <Link to="/app" className="landing-btn light">
            <Download aria-hidden="true" /> Descargar la app
          </Link>
        </section>
      )}

      <section className="landing-final" data-reveal>
        <h2>
          El cambio empieza con <span className="landing-gradient-text">un clic</span>.
        </h2>
        <Link to="/noticias" className="landing-btn primary">
          Entrar al portal <ArrowRight aria-hidden="true" />
        </Link>
      </section>

      <footer className="landing-footer">
        <span>
          © {new Date().getFullYear()} {siteName}
        </span>
        <nav aria-label="Información">
          <Link to="/sobre-nosotros">Sobre nosotros</Link>
          <Link to="/privacidad">Privacidad</Link>
          <Link to="/contacto">Contacto</Link>
        </nav>
      </footer>
    </div>
  )
}
