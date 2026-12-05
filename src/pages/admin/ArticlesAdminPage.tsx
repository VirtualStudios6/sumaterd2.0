import {
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  GripVertical,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { categoryName } from '../../components/ArticleParts'
import { ConfirmDialog, ErrorState, Notice, Spinner } from '../../components/Ui'
import {
  compareFeedOrder,
  deleteAdminArticle,
  getAdminArticles,
  reorderFeedArticles,
} from '../../services/articles'
import type { Article, ArticleStatus } from '../../types'
import { formatDate, toDate } from '../../utils/date'

const TABS: Array<{ value: ArticleStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'published', label: 'Publicados' },
  { value: 'draft', label: 'Borradores' },
]

export function ArticlesAdminPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [status, setStatus] = useState<ArticleStatus | 'all'>('all')
  const [term, setTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [deleting, setDeleting] = useState<Article | null>(null)
  const [deletingId, setDeletingId] = useState('')
  const [dragId, setDragId] = useState('')
  const [savingOrder, setSavingOrder] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const dragStartOrder = useRef('')
  const load = useCallback(() => {
    setLoading(true)
    setError('')
    getAdminArticles()
      .then((items) =>
        setArticles(
          [...items].sort(
            (a, b) => (toDate(b.updatedAt)?.getTime() ?? 0) - (toDate(a.updatedAt)?.getTime() ?? 0),
          ),
        ),
      )
      .catch(() => setError('No pudimos cargar los artículos.'))
      .finally(() => setLoading(false))
  }, [])
  useEffect(load, [load])
  const counts = useMemo(
    () => ({
      all: articles.length,
      published: articles.filter((a) => a.status === 'published').length,
      draft: articles.filter((a) => a.status === 'draft').length,
    }),
    [articles],
  )
  const visible = useMemo(() => {
    const needle = term.trim().toLowerCase()
    const items = articles.filter(
      (a) =>
        (status === 'all' || a.status === status) &&
        `${a.title} ${categoryName(a.category)} ${a.authorName}`.toLowerCase().includes(needle),
    )
    return status === 'published' ? [...items].sort(compareFeedOrder) : items
  }, [articles, status, term])
  // Solo se puede ordenar el feed en la pestaña Publicados y sin búsqueda activa.
  const sortable = status === 'published' && !term.trim()
  const publishedIds = useCallback(
    (items: Article[]) =>
      items
        .filter((a) => a.status === 'published')
        .sort(compareFeedOrder)
        .map((a) => a.id),
    [],
  )
  /** Mueve un artículo publicado a una nueva posición del feed (solo estado local). */
  const moveTo = (id: string, target: number) => {
    setArticles((current) => {
      const ids = publishedIds(current)
      const from = ids.indexOf(id)
      const to = Math.max(0, Math.min(ids.length - 1, target))
      if (from === -1 || from === to) return current
      ids.splice(to, 0, ...ids.splice(from, 1))
      const position = new Map(ids.map((itemId, index) => [itemId, index]))
      return current.map((a) => (position.has(a.id) ? { ...a, feedOrder: position.get(a.id) } : a))
    })
  }
  const saveOrder = async (ids: string[]) => {
    setSavingOrder(true)
    setError('')
    try {
      await reorderFeedArticles(ids)
      setMessage('Orden del feed guardado.')
    } catch {
      setError('No se pudo guardar el nuevo orden. Intenta nuevamente.')
      load()
    } finally {
      setSavingOrder(false)
    }
  }
  const onHandleDown = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    if (!sortable || savingOrder) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStartOrder.current = publishedIds(articles).join(',')
    setDragId(id)
    setMessage('')
  }
  const onHandleMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!dragId || !listRef.current) return
    const rows = [...listRef.current.querySelectorAll<HTMLLIElement>('li[data-id]')]
    let target = rows.length - 1
    for (let i = 0; i < rows.length; i++) {
      const rect = rows[i].getBoundingClientRect()
      if (e.clientY < rect.top + rect.height / 2) {
        target = i
        break
      }
    }
    const from = rows.findIndex((row) => row.dataset.id === dragId)
    if (target !== from) moveTo(dragId, target)
  }
  const onHandleUp = () => {
    if (!dragId) return
    setDragId('')
    const ids = publishedIds(articles)
    if (ids.join(',') !== dragStartOrder.current) void saveOrder(ids)
  }
  const onHandleKey = (e: KeyboardEvent<HTMLButtonElement>, id: string, index: number) => {
    if (!sortable || savingOrder) return
    const target = e.key === 'ArrowUp' ? index - 1 : e.key === 'ArrowDown' ? index + 1 : null
    if (target === null || target < 0 || target >= visible.length) return
    e.preventDefault()
    const ids = publishedIds(articles)
    ids.splice(target, 0, ...ids.splice(index, 1))
    moveTo(id, target)
    void saveOrder(ids)
    requestAnimationFrame(() =>
      listRef.current
        ?.querySelector<HTMLButtonElement>(`li[data-id="${id}"] .drag-handle`)
        ?.focus(),
    )
  }
  const confirmDelete = async () => {
    if (!deleting) return
    setDeletingId(deleting.id)
    setError('')
    try {
      await deleteAdminArticle(deleting.id)
      setDeleting(null)
      setMessage('Artículo eliminado correctamente.')
      load()
    } catch {
      setError('No se pudo eliminar el artículo. Intenta nuevamente.')
    } finally {
      setDeletingId('')
    }
  }
  return (
    <>
      <div className="admin-title">
        <div>
          <p>Contenido</p>
          <h1>Artículos</h1>
        </div>
        <Link className="button" to="/admin/articles/new">
          <Plus /> Nuevo artículo
        </Link>
      </div>
      <div className="toolbar">
        <div className="tabs" role="tablist">
          {TABS.map((tab) => (
            <button
              className={status === tab.value ? 'active' : ''}
              key={tab.value}
              role="tab"
              aria-selected={status === tab.value}
              onClick={() => setStatus(tab.value)}
            >
              {tab.label}
              <span className="tab-count">{counts[tab.value]}</span>
            </button>
          ))}
        </div>
        <label className="admin-search">
          <Search aria-hidden="true" />
          <input
            placeholder="Buscar por título, categoría o autor"
            aria-label="Buscar artículos"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </label>
      </div>
      {sortable && visible.length > 1 && (
        <p className="feed-order-hint">
          <GripVertical aria-hidden="true" /> Arrastra los artículos para definir su importancia en
          la portada. El primero aparece como artículo principal.
          {savingOrder && <span> Guardando…</span>}
        </p>
      )}
      {message && <Notice>{message}</Notice>}
      {error && <ErrorState message={error} />}
      {loading ? (
        <Spinner />
      ) : visible.length ? (
        <ul className={`admin-article-list${sortable ? ' sortable' : ''}`} ref={listRef}>
          {visible.map((a, index) => (
            <li key={a.id} data-id={a.id} className={dragId === a.id ? 'dragging' : undefined}>
              {sortable && (
                <button
                  type="button"
                  className="drag-handle"
                  aria-label={`Posición ${index + 1} en el feed: ${a.title}. Usa flechas arriba y abajo para mover`}
                  title="Arrastrar para ordenar"
                  onPointerDown={(e) => onHandleDown(e, a.id)}
                  onPointerMove={onHandleMove}
                  onPointerUp={onHandleUp}
                  onPointerCancel={onHandleUp}
                  onKeyDown={(e) => onHandleKey(e, a.id, index)}
                >
                  <span className="feed-position">{index + 1}</span>
                  <GripVertical aria-hidden="true" />
                </button>
              )}
              <Link
                className="admin-article-thumb"
                to={`/admin/articles/${a.id}/edit`}
                tabIndex={-1}
              >
                {a.coverImage ? (
                  <img src={a.coverImage} alt="" loading="lazy" />
                ) : (
                  <FileText aria-hidden="true" />
                )}
              </Link>
              <div className="admin-article-main">
                <Link to={`/admin/articles/${a.id}/edit`} className="admin-article-title">
                  {a.featured && <Star aria-label="Destacado" className="featured-star" />}
                  {a.title || 'Sin título'}
                </Link>
                <div className="admin-article-meta">
                  <span className={`status-pill ${a.status}`}>
                    {a.status === 'published' ? 'Publicado' : 'Borrador'}
                  </span>
                  <span>{categoryName(a.category)}</span>
                  <span>{a.authorName}</span>
                  <span>
                    {a.status === 'published'
                      ? `Publicado ${formatDate(a.publishedAt)}`
                      : `Editado ${formatDate(a.updatedAt)}`}
                  </span>
                </div>
              </div>
              <div className="table-actions">
                <Link
                  to={`/admin/articles/${a.id}/edit`}
                  aria-label={`Editar ${a.title}`}
                  title="Editar"
                >
                  <Edit3 />
                </Link>
                {a.status === 'published' ? (
                  <a
                    href={`/articulo/${a.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Ver ${a.title} en el sitio`}
                    title="Ver en el sitio"
                  >
                    <ExternalLink />
                  </a>
                ) : (
                  <Link
                    to={`/admin/articles/${a.id}/preview`}
                    aria-label={`Vista previa de ${a.title}`}
                    title="Vista previa"
                  >
                    <Eye />
                  </Link>
                )}
                <button
                  onClick={() => setDeleting(a)}
                  aria-label={`Eliminar ${a.title}`}
                  title="Eliminar"
                  className="danger"
                >
                  <Trash2 />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="admin-empty">
          <FileText aria-hidden="true" />
          <strong>{articles.length ? 'Sin resultados' : 'Aún no hay artículos'}</strong>
          <p>
            {articles.length
              ? 'Prueba con otra búsqueda o cambia de pestaña.'
              : 'Escribe el primero y publícalo cuando esté listo.'}
          </p>
          {!articles.length && (
            <Link className="button" to="/admin/articles/new">
              <Plus /> Nuevo artículo
            </Link>
          )}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="¿Eliminar este artículo?"
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        busy={Boolean(deletingId)}
      >
        {deleting ? `Eliminarás “${deleting.title}”. Esta acción no se puede deshacer.` : ''}
      </ConfirmDialog>
    </>
  )
}
