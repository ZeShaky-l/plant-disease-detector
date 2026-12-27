import { useState } from 'react'
import { Info, Plus } from 'lucide-react'
import { useGarden } from '../context/GardenContext'
import { useLanguage } from '../context/LanguageContext'
import { EmptyState, PageHeading } from '../components/Common'
import { PlantCard } from '../components/RecordCards'
import PlantForm from '../components/PlantForm'

export default function Garden() {
  const { t } = useLanguage()
  const { plants } = useGarden()
  const [adding, setAdding] = useState(false)
  const [saved, setSaved] = useState(null)

  return <>
    <PageHeading title="garden" description="gardenIntro">
      {!adding && <button className="button primary" type="button" onClick={() => setAdding(true)}><Plus size={18} aria-hidden="true" />{t('addPlant')}</button>}
    </PageHeading>
    <p className="notice"><Info size={18} aria-hidden="true" />{t('localGarden')}</p>
    {saved !== null && <p className="notice" role="status">{t(saved ? 'plantAdded' : 'saveWarning')}</p>}
    {adding && <PlantForm onCancel={() => setAdding(false)} onAdded={(stored) => {
      setSaved(stored)
      setAdding(false)
    }} />}
    {plants.length ? <div className="garden-grid">{plants.map((plant) => <PlantCard key={plant.id} plant={plant} />)}</div>
      : !adding && <div className="card"><EmptyState title="emptyGarden" description="emptyGardenBody" /></div>}
  </>
}
