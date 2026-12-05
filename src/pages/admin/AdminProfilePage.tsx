import { PenLine } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { ArticleSignature } from '../../components/ArticleParts'
import { ImageUploader } from '../../components/ImageUploader'
import { ErrorState, Notice, Spinner } from '../../components/Ui'
import { useAdmin } from '../../features/admin/AdminProvider'
import { getAdminProfile, saveAdminProfile } from '../../services/admin'
import type { AdminProfile } from '../../types'

const blank: AdminProfile = {
  displayName: '',
  role: '',
  photoUrl: '',
  signature: '',
  signatureImageUrl: '',
}

export function AdminProfilePage() {
  const { user, setProfile } = useAdmin()
  const [draft, setDraft] = useState<AdminProfile>(blank)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    getAdminProfile()
      .then(setDraft)
      .catch(() => setError('No pudimos cargar tu perfil.'))
      .finally(() => setLoading(false))
  }, [])
  const set = <K extends keyof AdminProfile>(key: K, value: AdminProfile[K]) => {
    setSaved(false)
    setDraft((d) => ({ ...d, [key]: value }))
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (draft.displayName.trim().length < 2) return setError('Escribe tu nombre.')
    setSaving(true)
    setError('')
    try {
      const next = await saveAdminProfile(draft)
      setDraft(next)
      setProfile(next)
      setSaved(true)
    } catch {
      setError('No pudimos guardar tu perfil. Intenta nuevamente.')
    } finally {
      setSaving(false)
    }
  }
  if (loading) return <Spinner label="Cargando perfil" />
  return (
    <>
      <div className="admin-title">
        <div>
          <p>Cuenta</p>
          <h1>Mi perfil</h1>
        </div>
      </div>
      {error && <ErrorState message={error} />}
      {saved && <Notice>Perfil guardado. Tu firma se actualizó en tus publicaciones.</Notice>}
      <form className="editor author-editor" onSubmit={(e) => void submit(e)}>
        <div className="editor-main">
          <div className="editor-pair">
            <label>
              Nombre para mostrar
              <input
                value={draft.displayName}
                onChange={(e) => set('displayName', e.target.value)}
                placeholder="Ej. María Rodríguez"
                maxLength={80}
                required
              />
            </label>
            <label>
              Cargo
              <input
                value={draft.role}
                onChange={(e) => set('role', e.target.value)}
                placeholder="Ej. Directora editorial"
                maxLength={80}
              />
            </label>
          </div>
          <label>
            Correo
            <input value={draft.email || user?.email || ''} disabled readOnly />
          </label>
          <label>
            Firma
            <textarea
              rows={3}
              value={draft.signature}
              onChange={(e) => set('signature', e.target.value)}
              placeholder="Ej. Gracias por leer. Escríbenos y súmate a la conversación."
              maxLength={280}
            />
            <small className="field-meta">
              <span>Aparece al final de cada artículo que publiques.</span>
              <span>{draft.signature.length}/280</span>
            </small>
          </label>
          <div className="profile-signature-preview">
            <p className="side-hint">
              <PenLine aria-hidden="true" /> Así se verá tu firma en los artículos:
            </p>
            <ArticleSignature
              publisher={{
                name: draft.displayName || 'Tu nombre',
                role: draft.role,
                photoUrl: draft.photoUrl,
                signature: draft.signature,
                signatureImageUrl: draft.signatureImageUrl,
              }}
            />
          </div>
        </div>
        <aside className="editor-side">
          <section>
            <h2>Foto</h2>
            <ImageUploader
              value={draft.photoUrl}
              alt={draft.displayName}
              area="authors"
              ownerId={`admin-${user?.uid || 'perfil'}`}
              kind="photo"
              onChange={(url) => set('photoUrl', url)}
            />
            <small className="side-hint">Cuadrada, al menos 400 × 400 px.</small>
          </section>
          <section>
            <h2>Firma manuscrita</h2>
            <ImageUploader
              value={draft.signatureImageUrl || ''}
              alt={`Firma de ${draft.displayName}`}
              area="authors"
              ownerId={`admin-${user?.uid || 'perfil'}`}
              kind="signature"
              onChange={(url) => set('signatureImageUrl', url)}
            />
            <small className="side-hint">
              Imagen de tu firma en tinta oscura sobre fondo blanco (PNG o JPG). El fondo blanco se
              funde con la página.
            </small>
          </section>
          <section>
            <button className="button full" type="submit" disabled={saving}>
              {saving ? 'Guardando…' : 'Guardar perfil'}
            </button>
          </section>
        </aside>
      </form>
    </>
  )
}
