import { Bell, Send, Trash2 } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import { ConfirmDialog, ErrorState, Spinner } from '../../components/Ui'
import {
  adminListNotifications,
  createNotification,
  deleteNotification,
  setNotificationActive,
  type SiteNotification,
} from '../../services/notifications'
import { isSafeUrl } from '../../utils/content'

const empty = { title: '', body: '', link: '' }

/** Panel: publicar avisos que aparecen en la campanita de la app y la web. */
export function NotificationsAdminPage() {
  const [items, setItems] = useState<SiteNotification[]>([])
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [deleting, setDeleting] = useState<SiteNotification | null>(null)

  const load = () =>
    adminListNotifications()
      .then(setItems)
      .catch(() => setError('No pudimos cargar las notificaciones.'))
      .finally(() => setLoading(false))

  useEffect(() => {
    void load()
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (form.title.trim().length < 3) return setError('El título debe tener al menos 3 caracteres.')
    if (!isSafeUrl(form.link.trim()))
      return setError('El enlace no es válido. Usa una ruta interna (/articulo/...) o https://')
    setSending(true)
    try {
      await createNotification(form)
      setForm(empty)
      setNotice('Notificación publicada. Ya aparece en la campanita de la app y la web.')
      await load()
    } catch {
      setError('No pudimos publicar la notificación.')
    } finally {
      setSending(false)
    }
  }

  const toggle = async (item: SiteNotification) => {
    try {
      await setNotificationActive(item.id, !item.active)
      await load()
    } catch {
      setError('No se pudo cambiar el estado.')
    }
  }

  const remove = async () => {
    if (!deleting) return
    try {
      await deleteNotification(deleting.id)
      setDeleting(null)
      await load()
    } catch {
      setError('No se pudo eliminar la notificación.')
    }
  }

  return (
    <>
      <div className="admin-title">
        <div>
          <p>Comunicación</p>
          <h1>Notificaciones</h1>
        </div>
      </div>
      {error && <ErrorState message={error} />}
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}

      <form className="form notifications-admin-form" onSubmit={(e) => void submit(e)}>
        <label>
          Título
          <input
            value={form.title}
            maxLength={80}
            placeholder="Ej.: Nuevo artículo de opinión"
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </label>
        <label>
          Mensaje <small>(opcional)</small>
          <textarea
            value={form.body}
            maxLength={300}
            rows={3}
            placeholder="Un texto corto que explique la notificación."
            onChange={(e) => setForm({ ...form, body: e.target.value })}
          />
        </label>
        <label>
          Enlace <small>(opcional: a dónde lleva al tocarla)</small>
          <input
            value={form.link}
            maxLength={500}
            placeholder="/articulo/mi-articulo o https://..."
            onChange={(e) => setForm({ ...form, link: e.target.value })}
          />
        </label>
        <button className="button" disabled={sending}>
          <Send aria-hidden="true" /> {sending ? 'Publicando…' : 'Publicar notificación'}
        </button>
      </form>

      <h2 className="notifications-admin-heading">Publicadas</h2>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="notifications-admin-empty">
          <Bell aria-hidden="true" /> Aún no has publicado notificaciones.
        </p>
      ) : (
        <ul className="notifications-admin-list">
          {items.map((item) => (
            <li key={item.id}>
              <div>
                <span className={`status-pill ${item.active ? 'published' : 'draft'}`}>
                  {item.active ? 'Visible' : 'Oculta'}
                </span>
                <strong>{item.title}</strong>
                {item.body && <p>{item.body}</p>}
                <small>
                  {item.createdAt?.toLocaleString('es-DO', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                  {item.link && ` · ${item.link}`}
                </small>
              </div>
              <div className="order-actions">
                <button onClick={() => void toggle(item)}>
                  {item.active ? 'Ocultar' : 'Mostrar'}
                </button>
                <button onClick={() => setDeleting(item)} aria-label="Eliminar">
                  <Trash2 />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Eliminar notificación"
        onConfirm={() => void remove()}
        onCancel={() => setDeleting(null)}
      >
        ¿Eliminar “{deleting?.title}”? Dejará de verse para todos.
      </ConfirmDialog>
    </>
  )
}
