import {
  Bell,
  ChevronDown,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PenSquare,
  Settings,
  SlidersHorizontal,
  UserPen,
  UserRoundCog,
  Vote,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { ThemeSwitchRow } from '../components/ThemeToggle'
import { Spinner } from '../components/Ui'
import { useAdmin } from '../features/admin/AdminProvider'
import '../admin.css'

export function AdminLayout() {
  const { authenticated, loading, logout, user, profile } = useAdmin()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  if (loading) return <Spinner label="Verificando acceso administrativo" />
  if (!authenticated) return <Navigate to="/admin/login" replace />
  const signOut = () => {
    void logout()
    navigate('/admin/login')
  }
  const email = user?.email || ''
  const groupActive = /^\/admin\/(users|change|settings)/.test(pathname)
  const links = (
    <>
      <NavLink to="/admin" end>
        <LayoutDashboard /> Resumen
      </NavLink>
      <NavLink to="/admin/articles">
        <FileText /> Artículos
      </NavLink>
      <NavLink to="/admin/authors">
        <PenSquare /> Autores
      </NavLink>
      <NavLink to="/admin/notifications">
        <Bell /> Notificaciones
      </NavLink>
      <NavLink to="/admin/forum">
        <MessageSquareText /> Foro
      </NavLink>
      {/* Sus cifras ya están en el Resumen: se agrupan en un desplegable */}
      <details className="admin-nav-group" open={groupActive || undefined}>
        <summary>
          <SlidersHorizontal /> Administración
          <ChevronDown className="chevron" aria-hidden="true" />
        </summary>
        <div>
          <NavLink to="/admin/users">
            <UserRoundCog /> Usuarios
          </NavLink>
          <NavLink to="/admin/change">
            <Vote /> Cambio
          </NavLink>
          <NavLink to="/admin/settings">
            <Settings /> Configuración
          </NavLink>
        </div>
      </details>
    </>
  )
  const foot = (
    <div className="admin-sidebar-foot">
      <NavLink to="/admin/profile" className="admin-user" title="Editar mi perfil">
        <span aria-hidden="true">
          {profile?.photoUrl ? (
            <img src={profile.photoUrl} alt="" width="32" height="32" />
          ) : (
            (profile?.displayName || email).charAt(0).toUpperCase() || 'A'
          )}
        </span>
        <div>
          <strong>{profile?.displayName || 'Administrador'}</strong>
          <small>{profile?.role || email}</small>
        </div>
        <UserPen aria-hidden="true" className="admin-user-edit" />
      </NavLink>
      <ThemeSwitchRow className="admin-theme-row" />
      <a href="/noticias" target="_blank" rel="noreferrer">
        <ExternalLink /> Ver sitio
      </a>
      <button onClick={signOut}>
        <LogOut /> Cerrar sesión
      </button>
    </div>
  )
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Brand />
        <p className="admin-nav-label">Gestión</p>
        <nav aria-label="Administración">{links}</nav>
        {foot}
      </aside>
      <header className="admin-mobile-head">
        <Brand />
        <button className="icon-button" onClick={() => setOpen(true)} aria-label="Abrir menú">
          <Menu />
        </button>
      </header>
      {open && (
        <div className="admin-mobile-nav" role="dialog" aria-modal="true" aria-label="Menú">
          <button onClick={() => setOpen(false)} aria-label="Cerrar menú">
            <X />
          </button>
          <nav aria-label="Administración">{links}</nav>
          {foot}
        </div>
      )}
      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  )
}
