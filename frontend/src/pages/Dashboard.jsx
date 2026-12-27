import { ArrowRight, History, Leaf, Lightbulb, MessageCircle, ScanLine, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import hero from '../assets/tomato-garden.webp'
import { useGarden } from '../context/GardenContext'
import { useLanguage } from '../context/LanguageContext'
import { EmptyState } from '../components/Common'
import { HistoryCard } from '../components/RecordCards'

const shortcuts = [
  { Icon: Sprout, path: '/garden', title: 'garden', description: 'gardenShortcut' },
  { Icon: History, path: '/history', title: 'history', description: 'historyShortcut' },
  { Icon: MessageCircle, path: '/assistant', title: 'assistant', description: 'assistantShortcut' },
]

function DashboardHero() {
  const { t } = useLanguage()
  return <section className="hero">
    <div className="hero-photo" style={{ backgroundImage: 'url(' + hero + ')' }} />
    <div className="hero-content">
      <h2>{t('heroTitle')}</h2>
      <p>{t('heroBody')}</p>
      <Link to="/diagnose" className="button hero-button"><ScanLine size={18} aria-hidden="true" />{t('diagnoseAction')}<ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
  </section>
}

function GardenOverview({ plants, history }) {
  const { t } = useLanguage()
  return <section aria-labelledby="overview">
    <h2 className="section-title" id="overview">{t('overview')}</h2>
    <div className="stats">
      {[
        { Icon: Sprout, value: plants, label: 'plantsTracked', path: '/garden' },
        { Icon: History, value: history, label: 'scansSaved', path: '/history' },
      ].map(({ Icon, value, label, path }) =>
        <Link key={path} to={path} className="card stat">
          <span className="icon-tile"><Icon size={22} aria-hidden="true" /></span>
          <span><strong>{value}</strong><small>{t(label)}</small></span>
          <ArrowRight className="stat-arrow" size={17} aria-hidden="true" />
        </Link>,
      )}
    </div>
  </section>
}

export default function Dashboard() {
  const { t } = useLanguage()
  const { plants, history } = useGarden()
  const tip = Math.floor(Date.now() / 86_400_000) % 3 + 1
  return <>
    <header className="page-heading dashboard-heading">
      <div><h1>{t('greeting')} <Leaf size={24} aria-hidden="true" /></h1><p>{t('welcome')}</p></div>
    </header>
    <DashboardHero />
    <div className="dashboard-grid">
      <div className="section-stack">
        <GardenOverview plants={plants.length} history={history.length} />
        <section>
          <div className="section-heading"><h2>{t('recent')}</h2><Link to="/history">{t('viewHistory')} <ArrowRight size={15} aria-hidden="true" /></Link></div>
          <div className="card">
            {history.length ? history.slice(0, 3).map((record) => <HistoryCard key={record.id} record={record} />)
              : <EmptyState Icon={ScanLine} title="emptyRecent" description="emptyRecentBody">
                <Link to="/diagnose" className="button secondary">{t('startScan')}</Link>
              </EmptyState>}
          </div>
        </section>
      </div>
      <aside className="section-stack">
        <section className="tip">
          <div className="tip-label"><Lightbulb size={18} aria-hidden="true" />{t('tip')}</div>
          <h2>{t('tipTitle' + tip)}</h2>
          <p>{t('tipBody' + tip)}</p>
        </section>
        <section>
          <h2 className="section-title">{t('quick')}</h2>
          <div className="card quick-list">
            {shortcuts.map(({ Icon, path, title, description }) => <Link to={path} key={path}>
              <span className="icon-tile"><Icon size={18} aria-hidden="true" /></span>
              <span><strong>{t(title)}</strong><small>{t(description)}</small></span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>)}
          </div>
        </section>
      </aside>
    </div>
  </>
}
