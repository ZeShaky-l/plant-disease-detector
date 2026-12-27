import { useEffect, useState } from 'react'
import { Leaf } from 'lucide-react'
import { api } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { diseaseLabel } from '../utils/disease'
import { ErrorState, LoadingState } from './Common'

export default function ModelSupport() {
  const { t, language } = useLanguage()
  const [open, setOpen] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const { signal } = controller
    Promise.allSettled([api.classes(signal), api.health(signal), api.modelInfo(signal)])
      .then(([list, health, model]) => {
        if (signal.aborted) return
        const classes = list.status === 'fulfilled' ? list.value?.classes : null
        if (!Array.isArray(classes) || !classes.length
          || classes.some((entry) => typeof entry?.disease !== 'string')) {
          setFailed(true)
          return
        }
        setData({
          classes,
          online: health.status === 'fulfilled' && health.value?.status === 'healthy',
          model: model.status === 'fulfilled' ? model.value : null,
        })
      })

    return () => controller.abort()
  }, [open, attempt])

  return <section className="card aside-card">
    <span className="icon-tile"><Leaf size={20} aria-hidden="true" /></span>
    <h2>{t('supported')}</h2>
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{t('showClasses')}</summary>
      {failed ? <>
        <ErrorState code="metadataError" />
        <button type="button" className="button secondary" onClick={() => {
          setFailed(false)
          setAttempt((value) => value + 1)
        }}>{t('retry')}</button>
      </> : data ? <>
        <p>{t('supportedCount', { count: data.classes.length })}</p>
        <ul>{data.classes.map((entry) => <li key={entry.class_id}>{diseaseLabel(entry.disease, language)}</li>)}</ul>
        {data.online && <p>{t('serviceOnline')}</p>}
        {typeof data.model?.model_name === 'string' && typeof data.model?.framework === 'string'
          && <p>{t('modelDetails')} · {data.model.model_name} ({data.model.framework})</p>}
      </> : <LoadingState />}
    </details>
  </section>
}
