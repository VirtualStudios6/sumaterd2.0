import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/client'
import { toDate } from '../utils/date'

/** Aviso que el equipo publica desde el panel y que se ve en la campanita de la app y la web. */
export interface SiteNotification {
  id: string
  title: string
  body: string
  /** Ruta interna (/articulo/...) o enlace https opcional. */
  link: string
  active: boolean
  createdAt: Date | null
}

export interface NotificationInput {
  title: string
  body: string
  link: string
}

const notifications = collection(db, 'notifications')

function fromDoc(id: string, data: Record<string, unknown>): SiteNotification {
  return {
    id,
    title: String(data.title ?? ''),
    body: String(data.body ?? ''),
    link: String(data.link ?? ''),
    active: data.active === true,
    createdAt: toDate(data.createdAt as Timestamp | null),
  }
}

/** Las notificaciones activas más recientes (lo que ve el público). */
export async function getActiveNotifications(max = 20) {
  const snap = await getDocs(
    query(notifications, where('active', '==', true), orderBy('createdAt', 'desc'), limit(max)),
  )
  return snap.docs.map((d) => fromDoc(d.id, d.data()))
}

/** Panel: todas, activas e inactivas. */
export async function adminListNotifications() {
  const snap = await getDocs(query(notifications, orderBy('createdAt', 'desc'), limit(100)))
  return snap.docs.map((d) => fromDoc(d.id, d.data()))
}

export async function createNotification(input: NotificationInput) {
  await addDoc(notifications, {
    title: input.title.trim(),
    body: input.body.trim(),
    link: input.link.trim(),
    active: true,
    createdAt: serverTimestamp(),
  })
}

export async function setNotificationActive(id: string, active: boolean) {
  await updateDoc(doc(db, 'notifications', id), { active })
}

export async function deleteNotification(id: string) {
  await deleteDoc(doc(db, 'notifications', id))
}
