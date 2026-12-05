import { Download, ShieldCheck, Smartphone } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useSiteSettings } from '../app/SiteSettingsProvider'
import { ANDROID_APK } from '../lib/constants'
export function AboutPage() {
  const { aboutText } = useSiteSettings()
  return (
    <Info title="Sobre nosotros">
      <TextBlocks value={aboutText} />
    </Info>
  )
}
export function PrivacyPage() {
  const { privacyText, privacyUpdatedAt, contactEmail } = useSiteSettings()
  return (
    <Info title="Privacidad">
      {privacyUpdatedAt && <p className="info-updated">Última actualización: {privacyUpdatedAt}</p>}
      <TextBlocks value={privacyText} />
      {contactEmail && (
        <p>
          Para ejercer tus derechos o realizar una consulta, escribe a{' '}
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>
      )}
    </Info>
  )
}
export function ContactPage() {
  const { contactEmail, contactText } = useSiteSettings()
  return (
    <Info title="Contacto">
      <TextBlocks value={contactText} />
      {contactEmail ? (
        <p>
          Puedes escribirnos a <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>
      ) : (
        <p>El equipo administrador debe configurar el correo oficial desde el panel.</p>
      )}
    </Info>
  )
}

export function AppDownloadPage() {
  return (
    <Info title="Descarga la app">
      <p>
        Lleva SumateRD en tu teléfono: abre los artículos, el foro y Proyecto Cambio con un toque, a
        pantalla completa y siempre con el contenido más reciente.
      </p>
      <div className="app-download-card">
        <span className="app-download-icon" aria-hidden="true">
          <img src="/icons/icon-192.png" alt="" width="72" height="72" />
        </span>
        <div>
          <strong>SumateRD para Android</strong>
          <small>
            Versión {ANDROID_APK.version} · {ANDROID_APK.size} · {ANDROID_APK.minAndroid}
          </small>
        </div>
        <a className="button" href={ANDROID_APK.url} download="SumateRD.apk">
          <Download aria-hidden="true" /> Descargar APK
        </a>
      </div>
      <ol className="app-download-steps">
        <li>
          <Smartphone aria-hidden="true" />
          <span>Toca “Descargar APK” desde tu teléfono Android.</span>
        </li>
        <li>
          <ShieldCheck aria-hidden="true" />
          <span>
            Abre el archivo descargado. Si Android lo pide, permite instalar apps de esta fuente (tu
            navegador o gestor de archivos).
          </span>
        </li>
        <li>
          <Download aria-hidden="true" />
          <span>Pulsa “Instalar” y abre SumateRD desde tu pantalla de inicio.</span>
        </li>
      </ol>
      <p className="info-updated">
        La app se actualiza sola con el contenido del sitio: no necesitas descargarla de nuevo para
        ver las últimas publicaciones.
      </p>
    </Info>
  )
}

function TextBlocks({ value }: { value: string }) {
  return value
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((paragraph) => <p key={paragraph}>{paragraph}</p>)
}
export function NotFoundPage() {
  return (
    <div className="container not-found">
      <span>404</span>
      <h1>No encontramos esta página.</h1>
      <p>La dirección puede haber cambiado o el contenido ya no está disponible.</p>
      <Link className="button" to="/">
        Volver al inicio
      </Link>
    </div>
  )
}
function Info({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="container narrow info-page">
      <Helmet>
        <title>{title} — SumateRD</title>
      </Helmet>
      <p className="eyebrow">SumateRD</p>
      <h1>{title}</h1>
      {children}
    </div>
  )
}
