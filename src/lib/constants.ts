import type { CategorySlug } from '../types'

export const CATEGORIES: Array<{ name: string; slug: CategorySlug; main?: boolean }> = [
  { name: 'Opinión', slug: 'opinion', main: true },
  { name: 'Sociedad y Política', slug: 'sociedad', main: true },
  { name: 'Cultura', slug: 'cultura', main: true },
  { name: 'Cambio', slug: 'cambio', main: true },
  { name: 'Migración haitiana', slug: 'migracion' },
  { name: 'Religión', slug: 'religion' },
  { name: 'Lotería', slug: 'loteria' },
  { name: 'Deporte', slug: 'deporte' },
  { name: 'Música', slug: 'musica' },
]

export const PUBLIC_CATEGORY_SLUGS: CategorySlug[] = CATEGORIES.map((category) => category.slug)
export const isPublicCategory = (slug: CategorySlug) => PUBLIC_CATEGORY_SLUGS.includes(slug)

/** APK de Android que se ofrece para descarga directa (public/descargas). */
export const ANDROID_APK = {
  url: '/descargas/sumaterd.apk?v=1.2.0',
  version: '1.2.0',
  /** versionCode del APK publicado: si la app instalada tiene uno menor, se avisa al entrar. */
  versionCode: 3,
  size: '1,6 MB',
  minAndroid: 'Android 7.0 o superior',
}

export const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')
export const PAGE_SIZE = 6
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** Página de donaciones (Patreon). */
export const DONATE_URL = 'https://www.patreon.com/cw/SumateRD/membership'
