import { useEffect, useState } from 'react'
import {
  ExternalLink,
  FileText,
  ImageOff,
  MessageSquareText,
  PenLine,
  Plus,
  Settings,
  UserRoundCog,
  Vote,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { categoryName } from '../../components/ArticleParts'
import { ErrorState, Spinner } from '../../components/Ui'
import { getAdminArticles, getDashboardCounts } from '../../services/articles'
import type { Article } from '../../types'
import { formatDate, toDate } from '../../utils/date'

/** "hace 5 min", "hace 3 h", "ayer"… y la fecha completa a partir de una semana. */
function timeAgo(value: Article['updatedAt']) {
  const date = toDate(value)
  if (!date) return 'Sin fecha'
  const minutes = Math.round((Date.now() - date.getTime()) / 60000)
  if (minutes < 1) return 'Ahora mismo'
  if (minutes < 60) return `Hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `Hace ${hours} h`
  const days = Math.round(hours / 24)
  if (days === 1) return 'Ayer'
  if (days < 7) return `Hace ${days} días`
  return formatDate(date)
}

export function DashboardPage() {
  const [counts, setCounts] = useState<{
    published: number
    drafts: number
    forumPosts: number
    changeInterests: number
  }>()
  const [recent, setRecent] = useState<Article[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    Promise.all([getDashboardCounts(), getAdminArticles()])
      .then(([c, a]) => {
        setCounts(c)
        setRecent(a.slice(0, 6))
      })
      .catch(() => setError('No se pudo cargar el resumen. Revisa la conexión y tus permisos.'))
  }, [])
  return (
    <>
      <div className="admin-title">
        <div>
          <p>Panel</p>
          <h1>Resumen</h1>
        </div>
        <Link className="button" to="/admin/articles/new">
          <Plus /> Nuevo artículo
        </Link>
      </div>
      {error && <ErrorState message={error} />}
      {!counts && !error ? (
        <Spinner />
      ) : (
        counts && (
          <div className="metric-grid">
            {[
              {
                label: 'Publicados',
                value: counts.published,
                icon: FileText,
                to: '/admin/articles',
              },
              {
                label: 'Conversaciones',
                value: counts.forumPosts,
                icon: MessageSquareText,
                to: '/admin/forum',
              },
              {
                label: 'Solicitudes Cambio',
                value: counts.changeInterests,
                icon: Vote,
                to: '/admin/change',
              },
            ].map(({ label, value, icon: Icon, to }) => (
              <Link key={label} to={to}>
                <span>
                  <Icon aria-hidden="true" /> {label}
                </span>
                <strong>{value.toLocaleString('es-DO')}</strong>
              </Link>
            ))}
          </div>
        )
      )}
      <nav className="admin-quick-chips" aria-label="Accesos rápidos">
        <span>Accesos rápidos</span>
        <Link to="/admin/users">
          <UserRoundCog aria-hidden="true" /> Usuarios
        </Link>
        <Link to="/admin/settings">
          <Settings aria-hidden="true" /> Configuración
        </Link>
      </nav>
      <section className="admin-section recent-activity">
        <div className="recent-activity-head">
          <h2>Últimas modificaciones</h2>
          <Link to="/admin/articles">Ver todos</Link>
        </div>
        {recent.length ? (
          <ul>
            {recent.map((a) => (
              <li key={a.id}>
                <Link className="recent-thumb" to={`/admin/articles/${a.id}/edit`} tabIndex={-1}>
                  {a.coverImage ? (
                    <img src={a.coverImage} alt="" loading="lazy" />
                  ) : (
                    <ImageOff aria-hidden="true" />
                  )}
                </Link>
                <div className="recent-body">
                  <Link to={`/admin/articles/${a.id}/edit`} className="recent-title">
                    {a.title || 'Sin título'}
                  </Link>
                  <small>
                    <span className={`status-pill ${a.status}`}>
                      {a.status === 'published' ? 'Publicado' : 'Borrador'}
                    </span>
                    <span>{categoryName(a.category)}</span>
                    {a.authorName && <span>{a.authorName}</span>}
                    <time title={formatDate(a.updatedAt)}>{timeAgo(a.updatedAt)}</time>
                  </small>
                </div>
                <div className="recent-actions">
                  <Link
                    to={`/admin/articles/${a.id}/edit`}
                    aria-label={`Editar ${a.title}`}
                    title="Editar"
                  >
                    <PenLine aria-hidden="true" />
                  </Link>
                  {a.status === 'published' && (
                    <a
                      href={`/articulo/${a.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Ver ${a.title} en el sitio`}
                      title="Ver en el sitio"
                    >
                      <ExternalLink aria-hidden="true" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>No hay modificaciones para mostrar.</p>
        )}
      </section>
    </>
  )
}
