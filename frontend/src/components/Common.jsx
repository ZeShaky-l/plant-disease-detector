import { AlertCircle, LoaderCircle, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

export function PageHeading({ title, description, children }) {
  const { t } = useLanguage()
  return <header className="page-heading">
    <div><h1>{t(title)}</h1>{description && <p>{t(description)}</p>}</div>
    {children}
  </header>
}

export function EmptyState({ Icon = Sprout, title, description, children }) {
  const { t } = useLanguage()
  return <div className="empty">
    <span className="icon-tile"><Icon size={23} aria-hidden="true" /></span>
    <h3>{t(title)}</h3>
    <p>{t(description)}</p>
    {children}
  </div>
}

export function ErrorState({ code }) {
  const { t } = useLanguage()
  return <p className="notice error" role="alert"><AlertCircle size={18} aria-hidden="true" />{t(code)}</p>
}

export function LoadingState({ label = 'loading' }) {
  const { t } = useLanguage()
  return <span className="loading" role="status"><LoaderCircle className="spinner" size={18} aria-hidden="true" />{t(label)}</span>
}

export function DiagnoseLink({ children }) {
  return <Link to="/diagnose" className="button primary">{children}</Link>
}
