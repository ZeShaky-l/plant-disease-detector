import { Camera, Check } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import DiagnosisUploader from '../components/DiagnosisUploader'
import ModelSupport from '../components/ModelSupport'
import { PageHeading } from '../components/Common'
import { useGarden } from '../context/GardenContext'
import { useLanguage } from '../context/LanguageContext'
import { useDiagnosis } from '../hooks/useDiagnosis'

export default function Diagnosis() {
  const { t } = useLanguage()
  const [params] = useSearchParams()
  const { plants } = useGarden()
  const plant = plants.find((entry) => entry.id === params.get('plant'))
  const upload = useDiagnosis(plant?.id)

  return <>
    <PageHeading title="diagnose" description="diagnoseIntro" />
    {plant && <p className="notice">{t('scanningPlant', { name: plant.name })}</p>}
    <div className="detail-grid">
      <DiagnosisUploader upload={upload} />
      <aside className="section-stack">
        <section className="card aside-card">
          <span className="icon-tile"><Camera size={21} aria-hidden="true" /></span>
          <h2>{t('photoTips')}</h2>
          <ul className="photo-tips">
            {['photoTip1', 'photoTip2', 'photoTip3'].map((key) =>
              <li key={key}><Check size={16} aria-hidden="true" /> {t(key)}</li>)}
          </ul>
        </section>
        <ModelSupport />
      </aside>
    </div>
  </>
}
