import { useId, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { useGarden } from '../context/GardenContext'
import { imageTypes, loadImage, thumbnail, validateImage } from '../utils/images'
import { ErrorState, LoadingState } from './Common'

export default function PlantForm({ diagnosis, onCancel, onAdded }) {
  const { t } = useLanguage()
  const { addPlant } = useGarden()
  const [error, setError] = useState(null)
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)
  const title = useId()
  const nameField = useId()
  const photoField = useId()

  async function submit(event) {
    event.preventDefault()
    if (submitting.current) return
    const fields = new FormData(event.currentTarget)
    const name = fields.get('name').trim()
    if (!name) {
      setError('invalidName')
      return
    }

    setError(null)
    submitting.current = true
    setPending(true)
    let image = diagnosis?.image
    try {
      const photo = fields.get('photo')
      if (photo?.name) {
        const validation = validateImage(photo)
        if (validation) {
          setError(validation)
          return
        }
        const decoded = await loadImage(photo)
        const { naturalWidth: width, naturalHeight: height } = decoded
        if (Math.max(width, height) > 10_000 || width * height > 25_000_000) {
          setError('dimensions')
          return
        }
        image = thumbnail(decoded)
      }

      const saved = addPlant({ name, image }, diagnosis)
      onAdded(saved)
    } catch {
      setError('invalidImage')
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return <form className="card plant-form" onSubmit={submit} aria-labelledby={title}>
    <h2 id={title}>{t('addPlant')}</h2>
    <label htmlFor={nameField}>{t('plantName')}</label>
    <input id={nameField} type="text" name="name" placeholder={t('plantPlaceholder')} required maxLength={70} autoFocus />
    {!diagnosis && <>
      <label htmlFor={photoField}>{t('plantPhoto')}</label>
      <input id={photoField} type="file" name="photo" accept={imageTypes} disabled={pending} />
      <p className="muted">{t('formats')}</p>
    </>}
    {error && <ErrorState code={error} />}
    <div className="button-row">
      <button className="button primary" disabled={pending}>
        {pending ? <LoadingState label="checking" /> : <><Plus size={18} aria-hidden="true" />{t('savePlant')}</>}
      </button>
      <button type="button" className="button secondary" onClick={onCancel} disabled={pending}>{t('cancel')}</button>
    </div>
  </form>
}
