import { ArrowRight, MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useSiteSettings } from '../app/SiteSettingsProvider'
import { ArticleCard, ArticleMeta, CategoryBadge, FitImage } from '../components/ArticleParts'
import { ContentSkeleton, EmptyState, ErrorState } from '../components/Ui'
import { isPublicCategory } from '../lib/constants'
import { useRevealOnScroll } from '../lib/reveal'
import { getFeedArticles } from '../services/articles'
import type { Article } from '../types'

export function HomePage() {
  const settings = useSiteSettings()
  const [articles, setArticles] = useState<Article[]>([])
  const [manualOrder, setManualOrder] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    Promise.allSettled([getFeedArticles(30)])
      .then(([articleResult]) => {
        if (articleResult.status === 'fulfilled') {
          setManualOrder(articleResult.value.manuallyOrdered)
          setArticles(
            articleResult.value.articles
              .filter((article) => isPublicCategory(article.category))
              .slice(0, 10),
          )
        }
        if (articleResult.status === 'rejected') {
          setLoadError('Parte de la portada no está disponible en este momento. Intenta recargar.')
        }
      })
      .finally(() => setLoading(false))
  }, [])
  useRevealOnScroll(
    '.home .lead-story, .home .secondary-stories .article-card, .home .latest .article-card, .home .section-heading, .home .category-strip a, .home .home-participation-cta',
    [loading, articles.length],
  )
  // Con orden manual, el primero del feed es la portada; si no, se usa el destacado.
  const main = (manualOrder ? undefined : articles.find((a) => a.featured)) || articles[0]
  const rest = articles.filter((a) => a.id !== main?.id)
  return (
    <>
      <Helmet>
        <title>SumateRD — República Dominicana en conversación</title>
      </Helmet>
      <div className="container home">
        {loading ? (
          <ContentSkeleton variant="home" label="Cargando portada" />
        ) : (
          <>
            {loadError && <ErrorState message={loadError} />}
            {main ? (
              <section className="featured-block" aria-labelledby="destacado">
                <div className="home-section-label">
                  <span>Selección editorial</span>
                  <small>Lecturas destacadas</small>
                </div>
                <div className="lead-grid">
                  <article className="lead-story">
                    {main.coverImage && (
                      <Link to={`/articulo/${main.slug}`}>
                        <FitImage src={main.coverImage} alt={main.coverImageAlt} priority />
                      </Link>
                    )}
                    <CategoryBadge category={main.category} />
                    <h2 id="destacado">
                      <Link to={`/articulo/${main.slug}`}>{main.title}</Link>
                    </h2>
                    <p>{main.summary}</p>
                    <ArticleMeta article={main} />
                  </article>
                  <div className="secondary-stories">
                    {rest.slice(0, 2).map((a) => (
                      <ArticleCard article={a} compact key={a.id} />
                    ))}
                  </div>
                </div>
              </section>
            ) : (
              <section className="home-empty-content">
                <EmptyState
                  title="Próximamente encontrarás nuevas publicaciones"
                  message="El equipo editorial está preparando el contenido de esta sección."
                />
              </section>
            )}
            {rest.length > 2 && (
              <section className="latest">
                <div className="section-heading">
                  <h2>Últimas publicaciones</h2>
                  <span>Lo más reciente</span>
                </div>
                <div className="article-list">
                  {rest.slice(2).map((a) => (
                    <ArticleCard article={a} key={a.id} />
                  ))}
                </div>
              </section>
            )}
            <section className="home-participation-cta">
              <div>
                <p className="eyebrow">{settings.participationEyebrow}</p>
                <h2>{settings.participationTitle}</h2>
                <p>{settings.participationText}</p>
              </div>
              <div>
                <Link className="button light" to="/categoria/opinion">
                  <MessageCircle aria-hidden="true" /> Participar en el foro
                </Link>
                <Link className="button cta-outline" to="/categoria/cambio">
                  Conocer Proyecto Cambio <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </>
  )
}
