import { useLanguage } from '../context/LanguageContext'
import { diseaseLabel } from '../utils/disease'

export default function PredictionCard({ prediction, rank }) {
  const { t, language, score } = useLanguage()
  const label = diseaseLabel(prediction.disease, language)
  return <li className={'prediction' + (rank === 1 ? ' best' : '')}>
    <span className="rank">{rank}</span>
    <div>
      <div className="prediction-label"><strong>{label}</strong><span>{score(prediction.confidence)}</span></div>
      <meter min={0} max={100} value={prediction.confidence} aria-label={label + ' · ' + t('modelScore')} />
    </div>
  </li>
}
