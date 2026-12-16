import { Clock3, Search, SearchX, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useSearchParams } from 'react-router-dom'
import { ArticleCard, categoryName } from '../components/ArticleParts'
import { ContentSkeleton, ErrorState } from '../components/Ui'
import { CATEGORIES, isPublicCategory } from '../lib/constants'
import { useRevealOnScroll } from '../lib/reveal'
import { getPublishedArticles } from '../services/articles'
import type { Article } from '../types'

const RECENT_KEY = 'sumaterd:recent-searches'

/** Minúsculas y sin acentos, para buscar "politica" y encontrar "Política". */
const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function readRecent(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string').slice(0, 6) : []
  } catch {
    return []
  }
}

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const [term, setTerm] = useState(params.get('q') || '')
  const [category, setCategory] = useState(params.get('categoria') || '')
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [recent, setRecent] = useState<string[]>(readRecent)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getPublishedArticles({ pageSize: 100 })
      .then(({ articles: items }) =>
        setArticles(items.filter((article) => isPublicCategory(article.category))),
      )
      .catch(() => setError('No pudimos cargar los artículos. Comprueba la conexión.'))
      .finally(() => setLoading(false))
  }, [])

  // Mantiene la búsqueda en la URL (se puede compartir y volver atrás).
  useEffect(() => {
    const next = new URLSearchParams()
    if (term.trim()) next.set('q', term.trim())
    if (category) next.set('categoria', category)
    setParams(next, { replace: true })
  }, [term, category, setParams])

  const index = useMemo(
    () =>
      articles.map((article) => ({
        article,
        text: normalize(
          [
            article.title,
            article.summary,
            article.authorName,
            categoryName(article.category),
            ...(article.tags || []),
          ].join(' '),
        ),
      })),
    [articles],
  )

  const words = normalize(term).split(/\s+/).filter(Boolean)
  const results = index
    .filter(({ article, text }) => {
      if (category && article.category !== category) return false
      return words.every((word) => text.includes(word))
    })
    .map(({ article }) => article)
  const searching = words.length > 0 || Boolean(category)
  useRevealOnScroll('.search-results .article-card', [term, category, articles.length])

  const remember = (value: string) => {
    const clean = value.trim()
    if (clean.length < 2) return
    const next = [clean, ...recent.filter((item) => item !== clean)].slice(0, 6)
    setRecent(next)
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    } catch {
      // sin almacenamiento
    }
  }
  const clearRecent = () => {
    setRecent([])
    try {
      localStorage.removeItem(RECENT_KEY)
    } catch {
      // sin almacenamiento
    }
  }

  return (
    <div className="search-screen container">
      <Helmet>
        <title>Buscar — SumateRD</title>
      </Helmet>
      <form
        className="search-bar"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          remember(term)
          inputRef.current?.blur()
        }}
      >
        <Search aria-hidden="true" />
        <label className="sr-only" htmlFor="search">
          Buscar artículos
        </label>
        <input
          id="search"
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          autoFocus
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          onBlur={() => remember(term)}
          placeholder="Buscar noticias, temas o autores"
        />
        {term && (
          <button
            type="button"
            className="search-clear"
            onClick={() => {
              setTerm('')
              inputRef.current?.focus()
            }}
            aria-label="Borrar búsqueda"
          >
            <X aria-hidden="true" />
          </button>
        )}
      </form>

      <div className="search-chips" role="tablist" aria-label="Filtrar por sección">
        <button
          type="button"
          role="tab"
          aria-selected={!category}
          className={!category ? 'active' : ''}
          onClick={() => setCategory('')}
        >
          Todo
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.slug}
            type="button"
            role="tab"
            aria-selected={category === c.slug}
            className={category === c.slug ? 'active' : ''}
            onClick={() => setCategory(category === c.slug ? '' : c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {error && <ErrorState message={error} />}
      {loading ? (
        <ContentSkeleton variant="list" label="Cargando artículos" />
      ) : searching ? (
        <section className="search-results" aria-live="polite">
          <p className="search-count">
            {results.length
              ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`
              : 'Sin resultados'}
          </p>
          {results.length ? (
            <div className="article-list">
              {results.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="search-empty">
              <SearchX aria-hidden="true" />
              <strong>No encontramos nada con “{term.trim()}”</strong>
              <span>Prueba con otra palabra o quita el filtro de sección.</span>
            </div>
          )}
        </section>
      ) : (
        <>
          {recent.length > 0 && (
            <section className="search-recent">
              <div className="search-section-head">
                <h2>Búsquedas recientes</h2>
                <button type="button" onClick={clearRecent}>
                  Borrar
                </button>
              </div>
              <ul>
                {recent.map((item) => (
                  <li key={item}>
                    <button type="button" onClick={() => setTerm(item)}>
                      <Clock3 aria-hidden="true" /> {item}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="search-results">
            <div className="search-section-head">
              <h2>Lo más reciente</h2>
            </div>
            <div className="article-list">
              {articles.slice(0, 8).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
