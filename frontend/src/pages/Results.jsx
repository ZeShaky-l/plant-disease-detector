import { useState } from 'react'
import { Info, Plus, ScanLine } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useGarden } from '../context/GardenContext'
import { useLanguage } from '../context/LanguageContext'
import { diseaseLabel } from '../utils/disease'
import { EmptyState, ErrorState, PageHeading } from '../components/Common'
import { PlantImage } from '../components/RecordCards'
import PlantForm from '../components/PlantForm'
import PredictionCard from '../components/PredictionCard'

export default function Results() {
  const { t, language, score, date } = useLanguage()
  const { history, plants } = useGarden()
  const { id } = useParams()
  const location = useLocation()
  const [adding, setAdding] = useState(false)
  const [savedPlant, setSavedPlant] = useState(null)
  const record = history.find((entry) => entry.id === id)
    || plants.find((plant) => plant.diagnosis?.id === id)?.diagnosis

  if (!record) return <>
    <PageHeading title="results" />
    <div className="card"><EmptyState Icon={ScanLine} title="resultMissing" description="resultMissingBody">
      <Link to="/history" className="button secondary">{t('viewHistory')}</Link>
      <Link to="/diagnose" className="button primary">{t('startScan')}</Link>
    </EmptyState></div>
  </>

  const { result } = record
  return <>
    <PageHeading title="results" description="resultsIntro">
      <Link className="button secondary" to="/diagnose"><ScanLine size={17} aria-hidden="true" />{t('newScan')}</Link>
    </PageHeading>
    {location.state?.notSaved && <ErrorState code="saveWarning" />}
    <div className="result-grid">
      <article className="card result-photo">
        <PlantImage src={record.image} alt={t('preview')} />
        <time dateTime={record.createdAt}>{date(record.createdAt)}</time>
      </article>
      <div className="section-stack">
        <section className="card result-summary">
          <span className="status healthy">{t('topMatch')}</span>
          <h2>{diseaseLabel(result.prediction, language)}</h2>
          <div className="result-score"><strong>{score(result.confidence)}</strong><span>{t('modelScore')}</span></div>
          <p>{t('resultExplanation')}</p>
        </section>
        <section className="card result-list">
          <h2>{t('topThree')}</h2>
          <ol>{result.top_predictions.map((prediction, index) =>
            <PredictionCard key={prediction.class_id} prediction={prediction} rank={index + 1} />)}</ol>
        </section>
      </div>
    </div>
    <p className="notice"><Info size={18} aria-hidden="true" />{t('confidenceNote')}</p>
    {savedPlant !== null && <p className="notice" role="status">{t(savedPlant ? 'plantAdded' : 'saveWarning')}</p>}
    {adding ? <PlantForm diagnosis={record} onCancel={() => setAdding(false)} onAdded={(saved) => {
      setAdding(false)
      setSavedPlant(saved)
    }} /> : <button className="button primary" type="button" onClick={() => setAdding(true)}><Plus size={18} aria-hidden="true" />{t('addFromResult')}</button>}
  </>
}
