import type { Timestamp } from 'firebase/firestore'

export type ArticleStatus = 'draft' | 'published'
export type CategorySlug =
  | 'opinion'
  | 'sociedad'
  | 'cultura'
  | 'politica'
  | 'cambio'
  | 'actualidad'
  | 'migracion'
  | 'religion'
  | 'loteria'
  | 'deporte'
  | 'musica'

export interface Article {
  id: string
  title: string
  slug: string
  summary: string
  content: string
  coverImage: string
  coverImageAlt: string
  authorId: string
  authorName: string
  /** Perfil de la colección authors; vacío = Redacción SumateRD */
  authorProfileId?: string
  category: CategorySlug
  tags: string[]
  keywords: string[]
  status: ArticleStatus
  featured: boolean
  /** Posición en el feed de portada (menor = más importante); ausente = sin ordenar */
  feedOrder?: number
  /** Firma del administrador que publicó el artículo */
  publisher?: ArticlePublisher
  createdAt: Timestamp | Date | string | null
  updatedAt: Timestamp | Date | string | null
  publishedAt: Timestamp | Date | string | null
  readingTime: number
  seoTitle?: string
  seoDescription?: string
}

export interface ArticlePublisher {
  uid?: string
  name: string
  role?: string
  photoUrl?: string
  signature?: string
  /** Imagen de la firma manuscrita */
  signatureImageUrl?: string
}

/** Perfil del administrador (nombre, cargo, foto y firma de sus publicaciones) */
export interface AdminProfile {
  displayName: string
  role: string
  photoUrl: string
  signature: string
  signatureImageUrl?: string
  email?: string
}

export interface CarouselPanel {
  id: string
  title: string
  message: string
  imageUrl: string
  imageAlt: string
  buttonText?: string
  buttonUrl?: string
  active: boolean
  order: number
  createdAt?: Timestamp | Date | string | null
  updatedAt?: Timestamp | Date | string | null
}

export type ForumTopic = 'comunidad' | 'pais' | 'educacion' | 'juventud' | 'accesibilidad'

export interface ForumPost {
  id: string
  title: string
  content: string
  topic: ForumTopic
  authorId: string
  authorName: string
  status: 'published' | 'hidden'
  createdAt: Timestamp | Date | string | null
  updatedAt: Timestamp | Date | string | null
}

export interface ForumReply {
  id: string
  content: string
  authorId: string
  authorName: string
  status: 'published' | 'hidden'
  createdAt: Timestamp | Date | string | null
}

export interface UserProfile {
  uid: string
  fullName: string
  email: string
  cedulaMasked: string
  phone?: string
  province?: string
  municipality?: string
  bio?: string
  authProvider?: 'google.com' | 'password'
  isAdmin?: boolean
  status: 'active' | 'disabled'
  createdAt: Timestamp | Date | string | null
  updatedAt: Timestamp | Date | string | null
}

export interface SiteSettings {
  siteName: string
  tagline: string
  contactEmail: string
  footerText: string
  homeEyebrow: string
  homeTitle: string
  homeDescription: string
  participationEyebrow: string
  participationTitle: string
  participationText: string
  aboutText: string
  privacyText: string
  privacyUpdatedAt: string
  contactText: string
}

export interface AdminUserRecord extends UserProfile {
  disabled?: boolean
  /** Cédula completa, solo disponible para administradores */
  cedula?: string
}

export type ChangeInterestStatus = 'new' | 'contacted' | 'accepted' | 'closed'

export interface ChangeInterestRecord {
  id: string
  fullName: string
  cedula?: string
  email: string
  phone: string
  province: string
  municipality: string
  participation: ChangeParticipation
  status: ChangeInterestStatus
  reference: string
  formalAffiliation: boolean
  createdAt: Timestamp | Date | string | null
  updatedAt: Timestamp | Date | string | null
}

export interface AdminForumPost extends ForumPost {
  replyCount: number
}

export type ChangeParticipation = 'ideas' | 'volunteer' | 'organizer' | 'information'

export interface ChangeInterestInput {
  fullName: string
  cedula: string
  email: string
  phone: string
  province: string
  municipality: string
  participation: ChangeParticipation
  adultConfirmed: boolean
  sensitiveDataConsent: boolean
  website?: string
}

export interface AuthorSocials {
  instagram?: string
  facebook?: string
  x?: string
  linkedin?: string
  website?: string
}

export interface Author {
  id: string
  name: string
  slug: string
  role: string
  bio: string
  photoUrl: string
  /** Imagen de la firma manuscrita que cierra sus artículos */
  signatureImageUrl?: string
  socials: AuthorSocials
  publishedCount?: number
  createdAt?: Timestamp | Date | string | null
  updatedAt?: Timestamp | Date | string | null
}
