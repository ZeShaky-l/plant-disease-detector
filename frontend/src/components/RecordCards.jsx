import { ArrowUpRight, Leaf, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { diseaseLabel, isHealthy } from '../utils/disease'

export function PlantImage({ src, alt, className = '' }) {
  return <div className={'plant-image ' + className}>
    {src ? <img src={src} alt={alt} loading="lazy" /> : <Leaf size={38} aria-hidden="true" />}
  </div>
}

export function HistoryCard({ record }) {
  const { t, date, score, language } = useLanguage()
  return <Link className="history-card" to={'/diagnose/results/' + record.id}>
    <PlantImage src={record.image} alt={t('preview')} />
    <div className="history-main">
      <strong>{diseaseLabel(record.result.prediction, language)}</strong>
      <time dateTime={record.createdAt}>{date(record.createdAt)}</time>
    </div>
    <span className="status">{score(record.result.confidence)}</span>
    <ArrowUpRight className="history-arrow" size={17} aria-hidden="true" />
  </Link>
}

export function PlantCard({ plant }) {
  const { t, date } = useLanguage()
  const latest = plant.diagnosis
  const status = latest ? (isHealthy(latest.result.prediction) ? 'healthy' : 'attention') : 'unchecked'
  return <article className="card plant-card">
    <PlantImage src={plant.image || latest?.image} alt={plant.name} />
    <div className="plant-content">
      <span className={'status ' + status}>{t(status)}</span>
      <h2>{plant.name}</h2>
      {latest && <p>{t('lastDiagnosis')} · <time dateTime={latest.createdAt}>{date(latest.createdAt)}</time></p>}
      <Link className="button secondary" to={'/diagnose?plant=' + encodeURIComponent(plant.id)}>
        <ScanLine size={17} aria-hidden="true" /> {t('scanPlant')}
      </Link>
    </div>
  </article>
}
