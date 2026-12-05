import {
  ArrowRight,
  ChevronDown,
  Download,
  Handshake,
  HeartHandshake,
  MessageCircle,
  Newspaper,
  Sparkles,
  UsersRound,
  Vote,
} from 'lucide-react'
import { useEffect, useState } from 'react'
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

export function LandingPage() {
  const { siteName } = useSiteSettings()
  const [articles, setArticles] = useState<Article[]>([])
  const installed = isInstalledApp()
  useEffect(() => {
    getFeedArticles(30)
      .then(({ articles: items }) => {
        const visible = items.filter((a) => isPublicCategory(a.category))
        setArticles(visible.slice(0, 3))
      })
      .catch(() => undefined)
  }, [])
  useRevealOnScroll('.landing [data-reveal]', [articles.length])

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
              <button type="button" className="landing-btn light small" disabled>
                <HeartHandshake aria-hidden="true" /> Donar
              </button>
              <span className="landing-soon">Próximamente</span>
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
