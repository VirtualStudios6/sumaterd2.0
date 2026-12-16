import { lazy, Suspense, type ComponentType } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { PageTransitionSplash } from '../components/PageTransitionSplash'
import { ContentSkeleton } from '../components/Ui'
import { PublicLayout } from '../layouts/PublicLayout'
import { isInstalledApp } from '../lib/appMode'

function lazyPage<T extends ComponentType>(loader: () => Promise<{ default: T }>) {
  return lazy(loader)
}

function RouteLoadingFallback() {
  // En la app, la cabecera y la barra inferior siguen visibles: solo el contenido muestra un esqueleto.
  if (isInstalledApp() && !window.location.pathname.startsWith('/admin'))
    return (
      <div className="container">
        <ContentSkeleton
          variant={window.location.pathname.startsWith('/articulo/') ? 'article' : 'list'}
          label="Cargando"
        />
      </div>
    )
  return <PageTransitionSplash />
}

const HomePage = lazyPage(() => import('../pages/HomePage').then((m) => ({ default: m.HomePage })))
const LandingPage = lazyPage(() =>
  import('../pages/LandingPage').then((m) => ({ default: m.LandingPage })),
)
const CategoryPage = lazyPage(() =>
  import('../pages/CategoryPage').then((m) => ({ default: m.CategoryPage })),
)
const ForumPage = lazyPage(() =>
  import('../pages/ForumPage').then((m) => ({ default: m.ForumPage })),
)
const ChangePage = lazyPage(() =>
  import('../pages/ChangePage').then((m) => ({ default: m.ChangePage })),
)
const ArticlePage = lazyPage(() =>
  import('../pages/ArticlePage').then((m) => ({ default: m.ArticlePage })),
)
const AuthorPage = lazyPage(() =>
  import('../pages/AuthorPage').then((m) => ({ default: m.AuthorPage })),
)
const AuthorsAdminPage = lazyPage(() =>
  import('../pages/admin/AuthorsAdminPage').then((m) => ({ default: m.AuthorsAdminPage })),
)
const AuthorEditorPage = lazyPage(() =>
  import('../pages/admin/AuthorEditorPage').then((m) => ({ default: m.AuthorEditorPage })),
)
const SearchPage = lazyPage(() =>
  import('../pages/SearchPage').then((m) => ({ default: m.SearchPage })),
)
const LoginPage = lazyPage(() =>
  import('../pages/AuthPages').then((m) => ({ default: m.LoginPage })),
)
const RegisterPage = lazyPage(() =>
  import('../pages/AuthPages').then((m) => ({ default: m.RegisterPage })),
)
const ResetPasswordPage = lazyPage(() =>
  import('../pages/AuthPages').then((m) => ({ default: m.ResetPasswordPage })),
)
const ProfilePage = lazyPage(() =>
  import('../pages/AuthPages').then((m) => ({ default: m.ProfilePage })),
)
const AboutPage = lazyPage(() =>
  import('../pages/StaticPages').then((m) => ({ default: m.AboutPage })),
)
const PrivacyPage = lazyPage(() =>
  import('../pages/StaticPages').then((m) => ({ default: m.PrivacyPage })),
)
const ContactPage = lazyPage(() =>
  import('../pages/StaticPages').then((m) => ({ default: m.ContactPage })),
)
const NotFoundPage = lazyPage(() =>
  import('../pages/StaticPages').then((m) => ({ default: m.NotFoundPage })),
)
const AdminLayout = lazyPage(() =>
  import('../layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })),
)
const AdminLoginPage = lazyPage(() =>
  import('../pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
)
const DashboardPage = lazyPage(() =>
  import('../pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const ArticlesAdminPage = lazyPage(() =>
  import('../pages/admin/ArticlesAdminPage').then((m) => ({ default: m.ArticlesAdminPage })),
)
const ArticleEditorPage = lazyPage(() =>
  import('../pages/admin/ArticleEditorPage').then((m) => ({ default: m.ArticleEditorPage })),
)
const ArticlePreviewPage = lazyPage(() =>
  import('../pages/admin/ArticlePreviewPage').then((m) => ({ default: m.ArticlePreviewPage })),
)
const NotificationsAdminPage = lazyPage(() =>
  import('../pages/admin/NotificationsAdminPage').then((m) => ({
    default: m.NotificationsAdminPage,
  })),
)
const CarouselAdminPage = lazyPage(() =>
  import('../pages/admin/CarouselAdminPage').then((m) => ({ default: m.CarouselAdminPage })),
)
const SettingsPage = lazyPage(() =>
  import('../pages/admin/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)
const ForumAdminPage = lazyPage(() =>
  import('../pages/admin/ForumAdminPage').then((m) => ({ default: m.ForumAdminPage })),
)
const AppDownloadPage = lazyPage(() =>
  import('../pages/StaticPages').then((m) => ({ default: m.AppDownloadPage })),
)
const AdminProfilePage = lazyPage(() =>
  import('../pages/admin/AdminProfilePage').then((m) => ({ default: m.AdminProfilePage })),
)
const UsersAdminPage = lazyPage(() =>
  import('../pages/admin/UsersAdminPage').then((m) => ({ default: m.UsersAdminPage })),
)
const ChangeInterestsAdminPage = lazyPage(() =>
  import('../pages/admin/ChangeInterestsAdminPage').then((m) => ({
    default: m.ChangeInterestsAdminPage,
  })),
)
const wait = (node: React.ReactNode) => (
  <Suspense fallback={<RouteLoadingFallback />}>{node}</Suspense>
)

// En la app instalada se entra directo al portal; en la web, la landing da la bienvenida.
function LandingGate() {
  return isInstalledApp() ? <Navigate to="/noticias" replace /> : wait(<LandingPage />)
}

const routes = [
  { path: '/', element: <LandingGate /> },
  {
    element: <PublicLayout />,
    children: [
      { path: 'noticias', element: wait(<HomePage />) },
      { path: 'categoria/opinion', element: wait(<ForumPage />) },
      { path: 'categoria/politica', element: <Navigate to="/categoria/sociedad" replace /> },
      { path: 'categoria/actualidad', element: <Navigate to="/noticias" replace /> },
      { path: 'categoria/cambio', element: wait(<ChangePage />) },
      { path: 'categoria/economia', element: <Navigate to="/categoria/cambio" replace /> },
      { path: 'categoria/:slug', element: wait(<CategoryPage />) },
      { path: 'articulo/:slug', element: wait(<ArticlePage />) },
      { path: 'autor/:slug', element: wait(<AuthorPage />) },
      { path: 'buscar', element: wait(<SearchPage />) },
      { path: 'login', element: wait(<LoginPage />) },
      { path: 'registro', element: wait(<RegisterPage />) },
      { path: 'recuperar-contrasena', element: wait(<ResetPasswordPage />) },
      { path: 'perfil', element: wait(<ProfilePage />) },
      { path: 'sobre-nosotros', element: wait(<AboutPage />) },
      { path: 'privacidad', element: wait(<PrivacyPage />) },
      { path: 'contacto', element: wait(<ContactPage />) },
      { path: 'app', element: wait(<AppDownloadPage />) },
      { path: '*', element: wait(<NotFoundPage />) },
    ],
  },
  { path: '/admin/login', element: wait(<AdminLoginPage />) },
  {
    path: '/admin',
    element: wait(<AdminLayout />),
    children: [
      { index: true, element: wait(<DashboardPage />) },
      { path: 'articles', element: wait(<ArticlesAdminPage />) },
      { path: 'articles/new', element: wait(<ArticleEditorPage />) },
      { path: 'articles/:id/edit', element: wait(<ArticleEditorPage />) },
      { path: 'articles/:id/preview', element: wait(<ArticlePreviewPage />) },
      { path: 'authors', element: wait(<AuthorsAdminPage />) },
      { path: 'authors/new', element: wait(<AuthorEditorPage />) },
      { path: 'authors/:id/edit', element: wait(<AuthorEditorPage />) },
      { path: 'carousel', element: wait(<CarouselAdminPage />) },
      { path: 'notifications', element: wait(<NotificationsAdminPage />) },
      { path: 'forum', element: wait(<ForumAdminPage />) },
      { path: 'users', element: wait(<UsersAdminPage />) },
      { path: 'change', element: wait(<ChangeInterestsAdminPage />) },
      { path: 'settings', element: wait(<SettingsPage />) },
      { path: 'profile', element: wait(<AdminProfilePage />) },
    ],
  },
] satisfies Parameters<typeof createBrowserRouter>[0]

const routerBase = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter(routes, { basename: routerBase })
