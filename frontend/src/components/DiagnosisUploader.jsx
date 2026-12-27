import { useId, useRef, useState } from 'react'
import { ImagePlus, ScanLine, Upload, X } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { imageTypes } from '../utils/images'
import { ErrorState, LoadingState } from './Common'

export default function DiagnosisUploader({ upload }) {
  const { t } = useLanguage()
  const { file, preview, error, checking, pending, choose, submit, cancel } = upload
  const input = useRef(null)
  const depth = useRef(0)
  const [dragging, setDragging] = useState(false)
  const title = useId()

  function drop(event) {
    event.preventDefault()
    depth.current = 0
    setDragging(false)
    const dropped = event.dataTransfer.files[0]
    if (dropped && !pending) choose(dropped)
  }

  return <form className="card uploader" onSubmit={submit} aria-labelledby={title} aria-busy={pending || checking}>
    <h2 id={title}>{t('uploadTitle')}</h2>
    <input ref={input} hidden type="file" accept={imageTypes} aria-label={t('uploadTitle')} disabled={pending}
      onChange={(event) => {
        if (event.target.files[0]) choose(event.target.files[0])
        event.target.value = ''
      }} />
    <div className={'dropzone' + (dragging ? ' dragging' : '') + (file ? ' has-image' : '')}
      onDragEnter={(event) => {
        event.preventDefault()
        depth.current += 1
        if (!pending) setDragging(true)
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        event.preventDefault()
        depth.current = Math.max(0, depth.current - 1)
        if (!depth.current) setDragging(false)
      }}
      onDrop={drop}>
      {file ? <>
        {preview && <img className="upload-preview" src={preview} alt={t('preview')} />}
        <div className="preview-actions">
          <span title={file.name}>{file.name}</span>
          <button className="button secondary" type="button" disabled={pending} onClick={() => input.current.click()}>{t('change')}</button>
          <button className="icon-button" type="button" disabled={pending} aria-label={t('remove')} onClick={() => choose(null)}><X size={19} aria-hidden="true" /></button>
        </div>
      </> : <>
        <span className="icon-tile upload-icon"><ImagePlus size={28} aria-hidden="true" /></span>
        <strong>{t('drop')}</strong>
        <p>{t('formats')}</p>
        <button className="button secondary" type="button" onClick={() => input.current.click()}>
          <Upload size={17} aria-hidden="true" /> {t('browse')}
        </button>
      </>}
    </div>
    {checking && <LoadingState label="checking" />}
    {error && <ErrorState code={error} />}
    <div className="upload-submit">
      <button className="button primary" disabled={!file || checking || pending}>
        {pending ? <LoadingState label="analyzing" /> : <><ScanLine size={18} aria-hidden="true" />{t('diagnoseAction')}</>}
      </button>
      {pending && <button className="button secondary" type="button" onClick={cancel}>{t('cancel')}</button>}
    </div>
    {pending && <p className="muted">{t('working')}</p>}
  </form>
}
