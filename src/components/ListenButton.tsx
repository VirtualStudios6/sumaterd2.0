import { Headphones, Pause, Play, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type Status = 'idle' | 'playing' | 'paused'

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

/** Parte el texto en frases cortas: Chrome corta las lecturas largas si van en una sola. */
function toChunks(text: string) {
  const sentences = text.replace(/\s+/g, ' ').match(/[^.!?¡¿]+[.!?]*|[¡¿][^.!?]*[.!?]*/g) ?? []
  const chunks: string[] = []
  let current = ''
  for (const sentence of sentences) {
    if ((current + sentence).length > 220 && current) {
      chunks.push(current.trim())
      current = ''
    }
    current += sentence
  }
  if (current.trim()) chunks.push(current.trim())
  return chunks
}

function pickSpanishVoice() {
  const voices = window.speechSynthesis.getVoices()
  const preferred = ['es-DO', 'es-US', 'es-MX', 'es-419', 'es-ES']
  for (const lang of preferred) {
    const voice = voices.find((v) => v.lang.replace('_', '-') === lang)
    if (voice) return voice
  }
  return voices.find((v) => v.lang.toLowerCase().startsWith('es')) ?? null
}

/** Lee el artículo en voz alta con la voz en español del dispositivo. */
export function ListenButton({ title, summary }: { title: string; summary?: string }) {
  const [status, setStatus] = useState<Status>('idle')
  const chunks = useRef<string[]>([])
  const index = useRef(0)
  const session = useRef(0)

  useEffect(() => {
    if (!supported) return
    // Carga las voces (en algunos navegadores llegan después).
    window.speechSynthesis.getVoices()
    return () => {
      session.current += 1
      window.speechSynthesis.cancel()
    }
  }, [])

  if (!supported) return null

  const speakFrom = (start: number) => {
    const synth = window.speechSynthesis
    const id = ++session.current
    synth.cancel()
    index.current = start
    const voice = pickSpanishVoice()
    const speakNext = () => {
      if (id !== session.current) return
      if (index.current >= chunks.current.length) {
        index.current = 0
        setStatus('idle')
        return
      }
      const utterance = new SpeechSynthesisUtterance(chunks.current[index.current])
      utterance.lang = voice?.lang ?? 'es-ES'
      if (voice) utterance.voice = voice
      utterance.rate = 1
      utterance.onend = () => {
        if (id !== session.current) return
        index.current += 1
        speakNext()
      }
      utterance.onerror = () => {
        if (id === session.current) setStatus('idle')
      }
      synth.speak(utterance)
    }
    setStatus('playing')
    speakNext()
  }

  const play = () => {
    if (status === 'paused') return speakFrom(index.current)
    const body = document.querySelector('.article-page .prose') as HTMLElement | null
    const text = [title, summary, body?.innerText].filter(Boolean).join('. ')
    chunks.current = toChunks(text)
    speakFrom(0)
  }

  // Pausar = cancelar y recordar la frase: pause() no funciona bien en Android.
  const pause = () => {
    session.current += 1
    window.speechSynthesis.cancel()
    setStatus('paused')
  }

  const stop = () => {
    session.current += 1
    window.speechSynthesis.cancel()
    index.current = 0
    setStatus('idle')
  }

  return (
    <div className="listen-control" role="group" aria-label="Escuchar artículo">
      <button
        type="button"
        className="listen-button"
        onClick={status === 'playing' ? pause : play}
        aria-label={
          status === 'playing'
            ? 'Pausar lectura'
            : status === 'paused'
              ? 'Continuar lectura'
              : 'Escuchar artículo'
        }
      >
        {status === 'playing' ? (
          <Pause aria-hidden="true" />
        ) : status === 'paused' ? (
          <Play aria-hidden="true" />
        ) : (
          <Headphones aria-hidden="true" />
        )}
        <span>
          {status === 'playing' ? 'Pausar' : status === 'paused' ? 'Continuar' : 'Escuchar'}
        </span>
      </button>
      {status !== 'idle' && (
        <button type="button" className="listen-stop" onClick={stop} aria-label="Detener lectura">
          <Square aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
