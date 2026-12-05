import { Link } from 'react-router-dom'
import { useSiteSettings } from '../app/SiteSettingsProvider'
export function Brand({ to = '/' }: { to?: string }) {
  const { siteName } = useSiteSettings()
  return (
    <Link to={to} className="brand" aria-label={`${siteName}, inicio`}>
      <img
        className="brand-logo"
        src={`${import.meta.env.BASE_URL}brand/logo.png`}
        alt={siteName}
      />
    </Link>
  )
}
