import { useEffect, useRef } from 'react'
import { ArrowUpRight, Globe2, History, LayoutDashboard, Leaf, MessageCircle, ScanLine, Sprout } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

const navigation = [
  { path: '/', label: 'dashboard', short: 'home', Icon: LayoutDashboard },
  { path: '/diagnose', label: 'diagnose', short: 'shortDiagnose', Icon: ScanLine },
  { path: '/garden', label: 'garden', short: 'shortGarden', Icon: Sprout },
  { path: '/history', label: 'history', short: 'shortHistory', Icon: History },
  { path: '/assistant', label: 'assistant', short: 'shortAssistant', Icon: MessageCircle },
]

function Brand() {
  const { t } = useLanguage()
  return <Link className="brand" to="/">
    <span className="brand-mark"><Leaf size={23} aria-hidden="true" /></span>
    <span><strong>PlantCare <b>AI</b></strong><small>{t('tagline')}</small></span>
  </Link>
}

function Navigation({ mobile = false }) {
  const { t } = useLanguage()
  return <nav className={mobile ? 'bottom-nav' : 'side-nav'} aria-label={t('workspace')}>
    {navigation.map(({ path, label, short, Icon }) =>
      <NavLink key={path} to={path} end={path === '/'}>
        <Icon size={19} aria-hidden="true" />
        <span>{t(mobile ? short : label)}</span>
      </NavLink>,
    )}
  </nav>
}

function LanguageSelector() {
  const { t, language, setLanguage } = useLanguage()
  return <label className="language">
    <Globe2 size={17} aria-hidden="true" />
    <span className="sr-only">{t('language')}</span>
    <select value={language} onChange={(event) => setLanguage(event.target.value)}>
      <option value="en" lang="en">English</option>
      <option value="hi" lang="hi">हिन्दी</option>
    </select>
  </label>
}

export default function Layout() {
  const { t, date } = useLanguage()
  const { pathname } = useLocation()
  const main = useRef(null)
  const currentPage = navigation.find(({ path }) => path === pathname || (path !== '/' && pathname.startsWith(path + '/')))
  const title = t(currentPage?.label || 'notFound')

  useEffect(() => {
    main.current.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    document.title = title + ' · PlantCare AI'
  }, [title])

  return <>
    <a className="skip" href="#content">{t('skip')}</a>
    <aside className="sidebar">
      <Brand />
      <div className="nav-heading">{t('workspace')}</div>
      <Navigation />
      <Link className="sidebar-action" to="/diagnose">
        <ScanLine size={18} aria-hidden="true" /> {t('diagnoseAction')} <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="mobile-brand"><Brand /></div>
        <span className="topbar-title">{title}</span>
        <div className="topbar-actions">
          <time className="topbar-date">{date(new Date(), { weekday: 'short', month: 'long', day: 'numeric' })}</time>
          <LanguageSelector />
        </div>
      </header>
      <main className="container" id="content" ref={main} tabIndex={-1}><Outlet /></main>
    </div>
    <Navigation mobile />
  </>
}
