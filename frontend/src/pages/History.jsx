import { useState } from 'react'
import { History as HistoryIcon, Info, Search } from 'lucide-react'
import { EmptyState, DiagnoseLink, PageHeading } from '../components/Common'
import { HistoryCard } from '../components/RecordCards'
import { useLanguage } from '../context/LanguageContext'
import { useGarden } from '../context/GardenContext'
import { diseaseLabel, isHealthy } from '../utils/disease'

export default function History() {
  const { t, language } = useLanguage()
  const { history } = useGarden()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const query = search.trim().toLocaleLowerCase()

  const visible = history.filter(({ result }) => {
    const label = diseaseLabel(result.prediction, language)
    const matches = [label, diseaseLabel(result.prediction, 'en')].some((text) =>
      text.toLocaleLowerCase().includes(query))
    return matches && (filter === 'all' || (filter === 'healthy') === isHealthy(result.prediction))
  })

  return <>
    <PageHeading title="history" description="historyIntro" />
    <p className="notice"><Info size={18} aria-hidden="true" />{t('localHistory')}</p>
    {history.length ? <>
      <div className="filter-bar">
        <label className="search-field"><Search size={18} aria-hidden="true" />
          <span className="sr-only">{t('search')}</span>
          <input type="search" placeholder={t('searchPlaceholder')} value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <label><span className="sr-only">{t('filter')}</span>
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            {['all', 'healthy', 'attention'].map((option) => <option key={option} value={option}>{t(option)}</option>)}
          </select>
        </label>
      </div>
      <div className="card">
        {visible.length ? visible.map((record) => <HistoryCard key={record.id} record={record} />)
          : <EmptyState Icon={Search} title="noMatches" description="noMatchesBody">
            <button className="button secondary" type="button" onClick={() => { setSearch(''); setFilter('all') }}>{t('clearFilters')}</button>
          </EmptyState>}
      </div>
    </> : <div className="card"><EmptyState Icon={HistoryIcon} title="emptyRecent" description="emptyRecentBody">
      <DiagnoseLink>{t('startScan')}</DiagnoseLink>
    </EmptyState></div>}
  </>
}
