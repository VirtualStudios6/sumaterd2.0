import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Info,
  Lightbulb,
  Megaphone,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { type FormEvent, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { ErrorState } from '../components/Ui'
import { DONATE_URL } from '../lib/constants'
import { registerChangeInterest } from '../services/change'
import type { ChangeInterestInput, ChangeParticipation } from '../types'
import { formatCedula, isValidCedula, normalizeCedula } from '../utils/cedula'

const provinces = [
  'Azua',
  'Bahoruco',
  'Barahona',
  'Dajabón',
  'Distrito Nacional',
  'Duarte',
  'Elías Piña',
  'El Seibo',
  'Espaillat',
  'Hato Mayor',
  'Hermanas Mirabal',
  'Independencia',
  'La Altagracia',
  'La Romana',
  'La Vega',
  'María Trinidad Sánchez',
  'Monseñor Nouel',
  'Monte Cristi',
  'Monte Plata',
  'Pedernales',
  'Peravia',
  'Puerto Plata',
  'Samaná',
  'San Cristóbal',
  'San José de Ocoa',
  'San Juan',
  'San Pedro de Macorís',
  'Sánchez Ramírez',
  'Santiago',
  'Santiago Rodríguez',
  'Santo Domingo',
  'Valverde',
]

const PARTICIPATION: Array<{
  value: ChangeParticipation
  title: string
  text: string
  icon: typeof Lightbulb
}> = [
  { value: 'ideas', title: 'Aportar ideas', text: 'Propuestas para el país', icon: Lightbulb },
  {
    value: 'volunteer',
    title: 'Ser voluntario',
    text: 'Colaborar en actividades',
    icon: HeartHandshake,
  },
  { value: 'organizer', title: 'Organizar', text: 'Movilizar mi comunidad', icon: UsersRound },
  { value: 'information', title: 'Informarme', text: 'Recibir novedades', icon: Megaphone },
]

const PRINCIPLES = [
  'Ideas con propósito',
  'Participación real',
  'Transparencia',
  'Unidad ciudadana',
]

const initialForm: ChangeInterestInput = {
  fullName: '',
  cedula: '',
  email: '',
  phone: '',
  province: '',
  municipality: '',
  participation: 'ideas',
  adultConfirmed: false,
  sensitiveDataConsent: false,
  website: '',
}

const STEPS = ['Participación', 'Tus datos', 'Confirmar']

export function ChangePage() {
  const [form, setForm] = useState(initialForm)
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const formRef = useRef<HTMLDivElement>(null)

  const update = <K extends keyof ChangeInterestInput>(key: K, value: ChangeInterestInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const goTo = (next: number) => {
    setError('')
    setStep(next)
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const validateData = () => {
    if (form.fullName.trim().length < 3) return 'Escribe tu nombre completo.'
    if (!isValidCedula(form.cedula)) return 'Revisa la cédula: debe tener 11 dígitos y ser válida.'
    if (!form.email.includes('@') || !form.email.includes('.'))
      return 'Escribe un correo electrónico válido.'
    if (!form.province) return 'Selecciona tu provincia.'
    return ''
  }

  const next = () => {
    if (step === 1) {
      const problem = validateData()
      if (problem) return setError(problem)
    }
    goTo(step + 1)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (step < 2) return next()
    const problem = validateData()
    if (problem) {
      setError(problem)
      return setStep(1)
    }
    setLoading(true)
    setError('')
    try {
      const result = await registerChangeInterest({ ...form, cedula: normalizeCedula(form.cedula) })
      setReference(result.reference)
      setForm(initialForm)
      setStep(0)
    } catch {
      setError('No pudimos enviar tu solicitud. Revisa tus datos e inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const choice = PARTICIPATION.find((p) => p.value === form.participation)

  return (
    <div className="change-app">
      <Helmet>
        <title>Proyecto Cambio — Súmate | SumateRD</title>
        <meta
          name="description"
          content="Súmate a Proyecto Cambio: aporta ideas, colabora y construye una nueva opción política para República Dominicana."
        />
      </Helmet>

      <section className="change-app-hero">
        <div className="container">
          <span className="change-app-badge">Proyecto Cambio</span>
          <h1>El cambio empieza contigo.</h1>
          <p>Súmate en menos de un minuto y ayúdanos a construir una nueva opción para el país.</p>
          <div className="change-app-chips" aria-label="Principios">
            {PRINCIPLES.map((principle) => (
              <span key={principle}>
                <CheckCircle2 aria-hidden="true" /> {principle}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="container change-app-body" ref={formRef}>
        <div className="change-app-card">
          {reference ? (
            <div className="change-app-success" role="status">
              <span className="change-app-success-icon">
                <CheckCircle2 aria-hidden="true" />
              </span>
              <h2>¡Ya eres parte!</h2>
              <p>Recibimos tu solicitud. Te contactaremos con los próximos pasos.</p>
              <span className="change-app-ref">Referencia {reference}</span>
              <button className="button secondary" onClick={() => setReference('')}>
                Registrar a otra persona
              </button>
            </div>
          ) : (
            <form className="change-app-form" onSubmit={(e) => void submit(e)} noValidate>
              <div className="change-steps" aria-label={`Paso ${step + 1} de ${STEPS.length}`}>
                {STEPS.map((label, index) => (
                  <span
                    key={label}
                    className={index < step ? 'done' : index === step ? 'current' : ''}
                  >
                    <i>{index < step ? <CheckCircle2 aria-hidden="true" /> : index + 1}</i>
                    {label}
                  </span>
                ))}
              </div>
              <div className="change-progress" aria-hidden="true">
                <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
              </div>

              {error && <ErrorState message={error} />}

              {step === 0 && (
                <fieldset className="change-step" key="step-0">
                  <legend>¿Cómo quieres participar?</legend>
                  <div className="participation-grid">
                    {PARTICIPATION.map(({ value, title, text, icon: Icon }) => (
                      <label
                        key={value}
                        className={`participation-tile${form.participation === value ? ' selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="participation"
                          value={value}
                          checked={form.participation === value}
                          onChange={() => update('participation', value)}
                        />
                        <Icon aria-hidden="true" />
                        <strong>{title}</strong>
                        <small>{text}</small>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {step === 1 && (
                <fieldset className="change-step" key="step-1">
                  <legend>Tus datos</legend>
                  <label>
                    Nombre completo
                    <input
                      required
                      minLength={3}
                      maxLength={100}
                      autoComplete="name"
                      value={form.fullName}
                      onChange={(event) => update('fullName', event.target.value)}
                    />
                  </label>
                  <label>
                    Cédula
                    <input
                      required
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="000-0000000-0"
                      maxLength={13}
                      value={formatCedula(form.cedula)}
                      onChange={(event) => update('cedula', normalizeCedula(event.target.value))}
                      aria-invalid={form.cedula.length === 11 && !isValidCedula(form.cedula)}
                    />
                    {form.cedula.length === 11 && !isValidCedula(form.cedula) && (
                      <small className="field-error">Esta cédula no es válida.</small>
                    )}
                  </label>
                  <label>
                    Correo electrónico
                    <input
                      required
                      type="email"
                      inputMode="email"
                      maxLength={254}
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => update('email', event.target.value)}
                    />
                  </label>
                  <div className="change-form-pair">
                    <label>
                      Teléfono <small>Opcional</small>
                      <input
                        type="tel"
                        maxLength={18}
                        autoComplete="tel"
                        placeholder="809 000 0000"
                        value={form.phone}
                        onChange={(event) => update('phone', event.target.value)}
                      />
                    </label>
                    <label>
                      Provincia
                      <select
                        required
                        value={form.province}
                        onChange={(event) => update('province', event.target.value)}
                      >
                        <option value="">Seleccionar</option>
                        {provinces.map((province) => (
                          <option key={province}>{province}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label>
                    Municipio <small>Opcional</small>
                    <input
                      maxLength={80}
                      autoComplete="address-level2"
                      value={form.municipality}
                      onChange={(event) => update('municipality', event.target.value)}
                    />
                  </label>
                  <label className="change-honeypot" aria-hidden="true">
                    Sitio web
                    <input
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(event) => update('website', event.target.value)}
                    />
                  </label>
                </fieldset>
              )}

              {step === 2 && (
                <fieldset className="change-step" key="step-2">
                  <legend>Confirma y envía</legend>
                  <dl className="change-summary">
                    <div>
                      <dt>Participación</dt>
                      <dd>{choice?.title}</dd>
                    </div>
                    <div>
                      <dt>Nombre</dt>
                      <dd>{form.fullName}</dd>
                    </div>
                    <div>
                      <dt>Provincia</dt>
                      <dd>{form.province}</dd>
                    </div>
                  </dl>
                  <label className="check">
                    <input
                      required
                      type="checkbox"
                      checked={form.adultConfirmed}
                      onChange={(event) => update('adultConfirmed', event.target.checked)}
                    />
                    Tengo 18 años o más y participo de forma voluntaria.
                  </label>
                  <label className="check">
                    <input
                      required
                      type="checkbox"
                      checked={form.sensitiveDataConsent}
                      onChange={(event) => update('sensitiveDataConsent', event.target.checked)}
                    />
                    <span>
                      Autorizo el uso de mis datos para gestionar mi participación (
                      <Link to="/privacidad">privacidad</Link>).
                    </span>
                  </label>
                  <p className="change-legal">
                    <ShieldCheck aria-hidden="true" /> Es una manifestación de interés, no una
                    afiliación formal ante la JCE.
                  </p>
                </fieldset>
              )}

              <div className="change-nav">
                {step > 0 && (
                  <button type="button" className="button secondary" onClick={() => goTo(step - 1)}>
                    <ArrowLeft aria-hidden="true" /> Atrás
                  </button>
                )}
                <button
                  className="button change-primary"
                  disabled={
                    loading || (step === 2 && (!form.adultConfirmed || !form.sensitiveDataConsent))
                  }
                >
                  {step < 2 ? (
                    <>
                      Continuar <ArrowRight aria-hidden="true" />
                    </>
                  ) : loading ? (
                    'Enviando…'
                  ) : (
                    'Enviar mi solicitud'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        <section className="change-donate">
          <HeartHandshake aria-hidden="true" />
          <div>
            <h2>Apoya el Proyecto Cambio</h2>
            <p>Tu aporte nos ayuda a llegar a más comunidades y a construir una nueva opción.</p>
          </div>
          <a className="button" href={DONATE_URL} target="_blank" rel="noopener noreferrer">
            Donar
          </a>
        </section>

        <a
          className="change-jce"
          href="https://jce.gob.do/Partidos-Politicos"
          target="_blank"
          rel="noreferrer"
        >
          <Info aria-hidden="true" /> Información oficial sobre partidos en la JCE
        </a>
      </div>
    </div>
  )
}
